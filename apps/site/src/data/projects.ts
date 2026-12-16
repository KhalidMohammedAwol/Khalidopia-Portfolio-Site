import { projectSchema, toPublicProject } from '../../../../packages/content-schema/src/index';
import { compareFilenames } from '../lib/filename-order.mjs';
import records from '../content/projects.json';

// Authoring records are validated on the server; only the allowlisted projection
// can be passed to a template. Never infer permission from a source folder.
const publishedRecords = records.map(record => projectSchema.parse(record)).filter(project => project.status === 'published');
export const publicProjects = publishedRecords.map(toPublicProject);
// Use private authoring filenames for ordering, then discard them from the
// collection projection. Only approved, referenced public images are included.
export const publicCollectionImages = Object.fromEntries(['portrait','event'].map(category => {
  const ordered = publishedRecords.filter(record => record.category === category).flatMap(record => {
    const project = toPublicProject(record);
    return project.images.map(image => {
      const sourceName = record.images.find(candidate => candidate.id === image.id)!.sourcePath;
      return { image, sourceName };
    });
  }).sort((left, right) => compareFilenames(left.sourceName, right.sourceName));
  const unique = new Map();
  for (const { image } of ordered) {
    const renditions = image.renditions.filter(item => item.format === 'webp').sort((a,b) => a.width - b.width);
    const fallback = renditions.at(-1) ?? image.renditions.at(-1)!;
    if (!unique.has(fallback.src)) unique.set(fallback.src, { src: fallback.src, alt: image.alt,
      width: fallback.width, height: fallback.height,
      focal: `${image.focalPoint?.x ?? 50}% ${image.focalPoint?.y ?? 12}%`,
      srcset: renditions.map(item => `${item.src} ${item.width}w`).join(', ') || undefined });
  }
  return [category, [...unique.values()]];
}));
if (new Set(publicProjects.map(project => project.slug)).size !== publicProjects.length) {
  throw new Error('Published project slugs must be unique.');
}
export const isStudyPreview = import.meta.env.SITE_RELEASE !== 'true';
