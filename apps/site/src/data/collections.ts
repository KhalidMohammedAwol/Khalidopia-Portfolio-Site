import { catalog } from './catalog';
import { isStudyPreview } from './projects';
export const collections = [
  { key: 'wedding', id: 'weddings', title: 'Weddings', href: '/work/weddings/', entries: catalog.weddings, tone: 'sage', subtitle: 'A day. A thousand little moments.', image: isStudyPreview ? { src: '/local-media/Bini-A7403177.webp', alt: 'A couple sharing a quiet moment beside the water', focal: '50% 55%' } : catalog.weddings[0]?.image },
  { key: 'portrait', id: 'portraits', title: 'Portraits', href: '/work/portraits/', entries: catalog.portraits, tone: 'peach', subtitle: 'A little more of you.', image: catalog.portraits[0]?.image },
  { key: 'film', id: 'videos', title: 'Videos', href: '/films/', entries: catalog.films, tone: 'lilac', subtitle: 'Stories, in motion.', image: catalog.films.find(entry => entry.image)?.image ?? (isStudyPreview ? { src: '/local-media/A7403422.webp', alt: 'A wedding portrait introducing the upcoming film collection', focal: '50% 30%' } : undefined) },
  { key: 'event', id: 'events', title: 'Events', href: '/work/events/', entries: catalog.events, tone: 'sky', subtitle: 'The joy of being together.', image: catalog.events[0]?.image }
];
export const collectionForCategory = (category: string) => collections.find(collection => collection.key === category.toLowerCase())!;
