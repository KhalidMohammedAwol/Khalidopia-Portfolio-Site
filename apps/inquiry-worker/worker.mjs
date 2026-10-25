const MAX_BODY_BYTES = 24000;
const unavailable = 'We couldn’t send your inquiry right now. Your details are still in the form. Please try again later.';
const validEmail = value => typeof value === 'string' && value.length <= 254 && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value);
const singleLine = (value, max) => typeof value === 'string' && value.length <= max && !/[\r\n\x00-\x1f]/.test(value);

async function readBody(request) {
  const reader = request.body?.getReader();
  if (!reader) return '';
  const chunks = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MAX_BODY_BYTES) { await reader.cancel(); throw new Error('Body too large'); }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length; }
  return new TextDecoder().decode(bytes);
}

// Standard Request/Response API: deploy as a Worker; tests inject the mail transport.
// Recipient, sender and API key are server bindings, never frontend variables.
export async function handleInquiry(request, env, transport = fetch) {
  const url = new URL(request.url);
  const origin = request.headers.get('Origin') || '';
  const origins = String(env.ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean);
  const allowed = origins.includes(origin);
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin' };
  if (allowed) Object.assign(headers, {
    'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept', 'Access-Control-Max-Age': '600'
  });
  const reply = (status, message, extraHeaders = {}) => {
    const responseHeaders = { ...headers, ...extraHeaders };
    if (request.headers.get('Accept')?.includes('application/json') || request.method === 'OPTIONS') {
      return Response.json({ ok: status >= 200 && status < 300, message }, { status, headers: responseHeaders });
    }
    // Every message is an application constant; never reflect user input or provider errors.
    const back = allowed ? `${origin}/inquire/` : '/';
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>Inquiry · Khalidopia</title><style>body{margin:12vh auto;padding:24px;max-width:600px;font:18px/1.6 system-ui;background:#faf9f5;color:#293630}a{color:inherit}</style><h1>${status >= 200 && status < 300 ? 'Thank you.' : 'Please try again.'}</h1><p>${status >= 200 && status < 300 ? message : 'Your inquiry could not be sent. Return to the form and try again.'}</p><a href="${back}">Return to the form</a></html>`, { status, headers: { ...responseHeaders, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'" } });
  };
  if (url.pathname !== '/api/inquire') return reply(404, 'Not found.');
  if (!allowed) return reply(403, 'This request could not be accepted.');
  if (request.method === 'OPTIONS') return reply(200, 'Ready.');
  if (request.method !== 'POST') return reply(405, 'Use the inquiry form to send a message.', { Allow: 'POST, OPTIONS' });
  if (Number(request.headers.get('Content-Length') || 0) > MAX_BODY_BYTES) return reply(413, 'Your message is too long.');
  const type = (request.headers.get('Content-Type') || '').split(';')[0];
  if (!['application/json', 'application/x-www-form-urlencoded'].includes(type)) return reply(415, 'This message format is not supported.');
  let data;
  try {
    const text = await readBody(request);
    data = type === 'application/json' ? JSON.parse(text) : Object.fromEntries(new URLSearchParams(text));
  } catch { return reply(400, 'Please check your details and try again.'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return reply(400, 'Please check your details and try again.');
  if (data.website) return reply(202, 'Thank you. Your inquiry has been received.');
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const message = typeof data.message === 'string' ? data.message.trim() : '';
  const date = data.date || '';
  const location = data.location || '';
  const eventType = data.eventType;
  if (!name || !singleLine(name, 160) || !validEmail(email) || !singleLine(email, 254) ||
      !['Wedding','Portrait','Event','Film','Something else'].includes(eventType) ||
      !message || message.length > 5000 || /\x00/.test(message) || !singleLine(location, 200) ||
      !singleLine(date, 10) || (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date))) {
    return reply(422, 'Please check your name, email, session type and message.');
  }
  if (!env.RESEND_API_KEY || !validEmail(env.INQUIRY_TO) || !validEmail(env.INQUIRY_FROM) || !env.INQUIRY_LIMITER) return reply(503, unavailable);
  try {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    // A modest per-location abuse limit. The platform binding owns its counters.
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
    const key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
    const { success } = await env.INQUIRY_LIMITER.limit({ key });
    if (!success) return reply(429, 'Please wait a minute before sending another inquiry.', { 'Retry-After': '60' });
    const requestId = typeof data.requestId === 'string' && /^[a-f0-9-]{36}$/i.test(data.requestId) ? data.requestId : crypto.randomUUID();
    const response = await transport('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': `inquiry/${requestId}` },
      signal: AbortSignal.timeout(10000),
      body: JSON.stringify({ from: env.INQUIRY_FROM, to: [env.INQUIRY_TO], reply_to: email,
        subject: `Khalidopia / ${eventType} inquiry`,
        text: `Name: ${name}\nEmail: ${email}\nSession: ${eventType}\nDate: ${date || 'Not specified'}\nLocation: ${location || 'Not specified'}\n\n${message}` })
    });
    if (!response.ok) return reply(502, unavailable);
    const result = await response.json();
    if (typeof result.id !== 'string' || !result.id) return reply(502, unavailable);
    return reply(200, 'Thank you. Your inquiry has been sent. I’ll be in touch using the email address you provided.');
  } catch { return reply(502, unavailable); }
}
export default { fetch: (request, env) => handleInquiry(request, env) };
