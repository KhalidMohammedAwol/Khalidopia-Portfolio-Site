import { isStudyPreview } from '../data/projects';
export function GET() {
  return new Response(isStudyPreview ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\nSitemap: https://khalidopia.com/sitemap.xml\n', { headers: { 'Content-Type': 'text/plain' } });
}
