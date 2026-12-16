import manifest from './collection-manifest.json';
import { isStudyPreview, publicCollectionImages } from './projects';
import type { CollectionPhoto } from '../components/PhotoGrid.astro';
export const collectionPhotos: Record<string, CollectionPhoto[]> = isStudyPreview ? {
  portrait: manifest.portraits,
  event: manifest.events
} : publicCollectionImages;
