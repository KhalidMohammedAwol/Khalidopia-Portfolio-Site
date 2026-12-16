import test from 'node:test';
import assert from 'node:assert/strict';
import { handleInquiry } from '../worker.mjs';

const form = { name: 'Test Visitor', email: 'visitor@example.test', eventType: 'Portrait', message: 'A portrait session, please.', date: '', location: '', requestId: 'aabbccdd-1122-3344-5566-778899aabbcc' };
const env = { ALLOWED_ORIGINS: 'https://portfolio.example', RESEND_API_KEY: 'test-only-key', INQUIRY_TO: 'private@example.test', INQUIRY_FROM: 'inquiries@example.test', INQUIRY_LIMITER: { limit: async () => ({ success: true }) } };
const request = (data = form, overrides = {}) => new Request('https://inquiries.example/api/inquire', { method: 'POST', headers: { Origin: 'https://portfolio.example', 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), ...overrides });
const noTransport = () => { throw Error('Mail transport must not be called'); };

test('sends only to the server recipient and supports safe reply-to and retry deduplication', async () => {
  let calls = 0;
  const response = await handleInquiry(request({ ...form, to: 'attacker@example.test' }), env, async (url, init) => {
    calls++;
    assert.equal(url, 'https://api.resend.com/emails');
    const body = JSON.parse(init.body);
    assert.deepEqual(body.to, ['private@example.test']);
    assert.equal(body.from, 'inquiries@example.test');
    assert.equal(body.reply_to, form.email);
    assert.equal(init.headers['Idempotency-Key'], `inquiry/${form.requestId}`);
    assert.ok(body.text.includes(form.message));
    return Response.json({ id: 'test-message-id' });
  });
  assert.equal(response.status, 200);
  const body = await response.text();
  assert.ok(!body.includes(env.INQUIRY_TO));
  assert.ok(!body.includes(env.RESEND_API_KEY));
  assert.equal(calls, 1);
});

test('fails closed until mail credentials and rate limiting are configured', async () => {
  for (const missing of ['RESEND_API_KEY','INQUIRY_TO','INQUIRY_FROM','INQUIRY_LIMITER']) {
    const response = await handleInquiry(request(), { ...env, [missing]: undefined }, noTransport);
    assert.equal(response.status, 503);
    assert.equal((await response.json()).ok, false);
  }
});

test('rejects invalid fields, header injection, invalid dates and oversized bodies', async () => {
  for (const change of [{name:''},{email:'not-an-email'},{name:'Test\nBcc:bad@example.test'},{eventType:'invalid'},{message:' '},{message:'a'.repeat(5001)},{location:[]},{date:'2026-02-30'}]) {
    const response = await handleInquiry(request({ ...form, ...change }), env, noTransport);
    assert.equal(response.status, 422, JSON.stringify(change));
  }
  const large = await handleInquiry(request({ ...form, message: 'x'.repeat(25000) }), env, noTransport);
  assert.equal(large.status, 400);
});

test('blocks cross-origin requests and exposes CORS only to the configured site', async () => {
  const rejected = await handleInquiry(request(form, { headers: { Origin:'https://other.example', Accept:'application/json' } }), env, noTransport);
  assert.equal(rejected.status, 403);
  assert.equal(rejected.headers.has('Access-Control-Allow-Origin'), false);
  const preflight = await handleInquiry(new Request('https://inquiries.example/api/inquire', { method:'OPTIONS', headers:{Origin:'https://portfolio.example'} }), env, noTransport);
  assert.equal(preflight.status, 200);
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), 'https://portfolio.example');
});

test('rate limits and honeypot submissions never send email', async () => {
  assert.equal((await handleInquiry(request(), { ...env, INQUIRY_LIMITER: {limit:async()=>({success:false})} }, noTransport)).status, 429);
  assert.equal((await handleInquiry(request({...form,website:'bot-filled'}), env, noTransport)).status, 202);
});

test('provider failures, bad responses and network outages never claim success or expose private errors', async () => {
  for (const transport of [async()=>new Response('private provider diagnostic', {status:401}),async()=>{throw Error(env.RESEND_API_KEY);},async()=>Response.json({})]) {
    const response = await handleInquiry(request(), env, transport);
    assert.equal(response.status, 502);
    const body = await response.text();
    assert.ok(!body.includes(env.RESEND_API_KEY));
    assert.ok(!body.includes('private provider diagnostic'));
    assert.equal(JSON.parse(body).ok, false);
  }
});

test('supports no-JavaScript POSTs with safe HTML responses', async () => {
  const response = await handleInquiry(request(form, {
    headers:{Origin:'https://portfolio.example','Content-Type':'application/x-www-form-urlencoded',Accept:'text/html'},
    body:new URLSearchParams(form).toString()
  }), env, async()=>Response.json({id:'test-id'}));
  assert.equal(response.status, 200);
  assert.match(response.headers.get('Content-Type'), /text\/html/);
  const html = await response.text();
  assert.ok(html.includes('https://portfolio.example/inquire/'));
  assert.ok(!html.includes(form.email));
  assert.ok(!html.includes(env.INQUIRY_TO));
});
