import { publicProjects, isStudyPreview } from "./projects";
export type CatalogEntry = { slug: string; title: string; category: string; image?: { src: string; alt: string; focal: string }; href?: string };

const weddingImage = (src: string, alt = "Approved wedding study image") => ({ src, alt, focal: "50% 12%" });
const eventImage = (src: string) => ({ src, alt: "Approved event study image", focal: "50% 12%" });
const portraitImage = (src: string) => ({ src, alt: "Approved portrait study image", focal: "50% 12%" });

const studyCatalog = {
  weddings: [
    { slug: "wedding-study", title: "Wedding gallery 01", category: "Wedding", image: weddingImage("/local-media/A7403405.webp"), href: "/work/wedding-study/" },
    { slug: "wedding-02", title: "Wedding gallery 02", category: "Wedding", image: weddingImage("/local-media/Bini-A7403177.webp") },
    { slug: "wedding-03", title: "Wedding gallery 03", category: "Wedding", image: weddingImage("/local-media/Dram-A7403846.webp") },
    { slug: "wedding-04", title: "Wedding gallery 04", category: "Wedding", image: weddingImage("/local-media/Hiruye-A7401081.webp") },
    ...Array.from({ length: 6 }, (_, index) => ({ slug: `wedding-pending-${index + 5}`, title: `Wedding gallery ${String(index + 5).padStart(2, "0")}`, category: "Wedding" }))
  ],
  portraits: [
    { slug: "portrait-01", title: "Portrait session 01", category: "Portrait", image: portraitImage("/local-media/AMerwa-A7400012.webp") },
    { slug: "portrait-02", title: "Portrait session 02", category: "Portrait", image: portraitImage("/local-media/Abas-DSC08529.webp") },
    { slug: "portrait-03", title: "Portrait session 03", category: "Portrait", image: portraitImage("/local-media/BAAElu-A7404418.webp") },
    { slug: "portrait-04", title: "Portrait session 04", category: "Portrait", image: portraitImage("/local-media/BAbas-A7406684.webp") },
    { slug: "portrait-05", title: "Portrait session 05", category: "Portrait", image: portraitImage("/local-media/CFam-A7400277-copy.webp") },
    { slug: "portrait-06", title: "Portrait session 06", category: "Portrait", image: portraitImage("/local-media/Junayd-A7403134.webp") },
    ...Array.from({ length: 4 }, (_, index) => ({ slug: `portrait-pending-${index + 7}`, title: `Portrait session ${String(index + 7).padStart(2, "0")}`, category: "Portrait" }))
  ],
  events: [
    { slug: "event-study", title: "Event gallery 01", category: "Event", image: eventImage("/local-media/DSC06820.webp"), href: "/work/event-study/" },
    { slug: "event-02", title: "Event gallery 02", category: "Event", image: eventImage("/local-media/Hilal-A7403941.webp") },
    { slug: "event-03", title: "Event gallery 03", category: "Event", image: eventImage("/local-media/Iman-Grad-A7400207.webp") },
    ...Array.from({ length: 7 }, (_, index) => ({ slug: `event-pending-${index + 4}`, title: `Event gallery ${String(index + 4).padStart(2, "0")}`, category: "Event" }))
  ],
  films: Array.from({ length: 10 }, (_, index) => ({ slug: `film-pending-${index + 1}`, title: `Film ${String(index + 1).padStart(2, "0")}`, category: "Film" }))
} satisfies Record<string, CatalogEntry[]>;

const releaseEntries: CatalogEntry[] = publicProjects.map(project => {
  const cover = project.images.find(image => image.id === project.coverImageId)!;
  const rendition = cover.renditions.find(item => item.format === 'webp') ?? cover.renditions[0];
  return { slug: project.slug, title: project.title,
    category: project.category === 'wedding' ? 'Wedding' : project.category === 'portrait' ? 'Portrait' : 'Event',
    image: { src: rendition.src, alt: cover.alt, focal: `${cover.focalPoint?.x ?? 50}% ${cover.focalPoint?.y ?? 12}%` } };
});
export const catalog: Record<'weddings' | 'portraits' | 'events' | 'films', CatalogEntry[]> = isStudyPreview ? studyCatalog : {
  weddings: releaseEntries.filter(entry => entry.category === 'Wedding'),
  portraits: releaseEntries.filter(entry => entry.category === 'Portrait'),
  events: releaseEntries.filter(entry => entry.category === 'Event'),
  films: releaseEntries.filter(entry => publicProjects.find(project => project.slug === entry.slug)?.film)
};
