import { publicProjects, isStudyPreview } from '../data/projects';
export function GET() {
  const paths = isStudyPreview ? [] : ['/', '/collections/', '/about/', '/inquire/', '/privacy/', '/work/weddings/', '/work/portraits/', '/films/', '/work/events/', ...publicProjects.map(project => `/work/gallery/${project.slug}/`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${paths.map(path => `<url><loc>https://khalidopia.com${path}</loc></url>`).join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
}
