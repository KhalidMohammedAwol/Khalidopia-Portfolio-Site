import path from "node:path";
import { fileURLToPath } from "node:url";
import { readdir, writeFile, mkdir, access } from "node:fs/promises";
import sharp from "sharp";
import { compareFilenames } from "../src/lib/filename-order.mjs";

const appRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputRoot = path.join(appRoot, "public", "local-media");
await mkdir(outputRoot, { recursive: true });
const images = [
  ["../../Photos/weddings/BKemal/A7403405.jpg", "A7403405.webp"],
  ["../../Photos/weddings/BKemal/A7403422.jpg", "A7403422.webp"],
  ["../../Photos/weddings/BKemal/A7403519.jpg", "A7403519.webp"],
  ["../../Photos/events/Ayman/DSC06820.jpg", "DSC06820.webp"],
  ["../../Photos/events/Ayman/DSC06846.jpg", "DSC06846.webp"],
  ["../../Photos/events/Ayman/DSC06850.jpg", "DSC06850.webp"],
  ["../../Photos/weddings/Bini/A7403177.jpg", "Bini-A7403177.webp"],
  ["../../Photos/weddings/Dram/A7403846.jpg", "Dram-A7403846.webp"],
  ["../../Photos/weddings/Hiruye/A7401081.jpg", "Hiruye-A7401081.webp"],
  ["../../Photos/events/Hilal/A7403941.jpg", "Hilal-A7403941.webp"],
  ["../../Photos/events/Iman_Grad/A7400207.jpg", "Iman-Grad-A7400207.webp"],
  ["../../Photos/portraits/AMerwa/A7400012.jpg", "AMerwa-A7400012.webp"],
  ["../../Photos/portraits/Abas/DSC08529.jpg", "Abas-DSC08529.webp"],
  ["../../Photos/portraits/BAAElu/A7404418.jpg", "BAAElu-A7404418.webp"],
  ["../../Photos/portraits/BAbas/A7406684.jpg", "BAbas-A7406684.webp"],
  ["../../Photos/portraits/CFam/A7400277 copy.jpg", "CFam-A7400277-copy.webp"],
  ["../../Photos/portraits/Junayd/A7403134.jpg", "Junayd-A7403134.webp"]
];

await Promise.all(images.map(async ([source, output]) => {
  let input = path.resolve(appRoot, source);
  try { await access(input); } catch {
    const folder = path.dirname(input);
    const candidates = (await readdir(folder)).filter(file => /\.jpe?g$/i.test(file)).sort(compareFilenames);
    if (!candidates.length) return;
    input = path.join(folder, candidates[0]);
  }
  await sharp(input).rotate().resize({ width: 1600, withoutEnlargement: true }).toColourspace("srgb").webp({ quality: 82 }).toFile(path.join(outputRoot, output));
}));

const sessions = [
  ["wedding-study", "wedding", "../../Photos/weddings/BKemal"], ["wedding-02", "wedding", "../../Photos/weddings/Bini"], ["wedding-03", "wedding", "../../Photos/weddings/Dram"], ["wedding-04", "wedding", "../../Photos/weddings/Hiruye"],
  ["event-study", "event", "../../Photos/events/Ayman"], ["event-02", "event", "../../Photos/events/Hilal"], ["event-03", "event", "../../Photos/events/Iman_Grad"],
  ["portrait-01", "portrait", "../../Photos/portraits/AMerwa"], ["portrait-02", "portrait", "../../Photos/portraits/Abas"], ["portrait-03", "portrait", "../../Photos/portraits/BAAElu"], ["portrait-04", "portrait", "../../Photos/portraits/BAbas"], ["portrait-05", "portrait", "../../Photos/portraits/CFam"], ["portrait-06", "portrait", "../../Photos/portraits/Junayd"]
];
const manifest = [];
for (const [slug, category, relativeDirectory] of sessions) {
  const directory = path.resolve(appRoot, relativeDirectory);
  const files = (await readdir(directory)).filter((file) => /\.jpe?g$/i.test(file)).sort().slice(0, 20);
  const ready = files.length >= 15;
  const gallery = ready ? files.map((file, index) => {
    const output = `${slug}-${String(index + 1).padStart(2, "0")}.webp`;
    return { src: `/local-media/${output}`, alt: `Approved ${category} study image`, focal: "50% 12%", source: path.join(relativeDirectory, file), output };
  }) : [];
  if (ready) await Promise.all(gallery.map((image, index) => sharp(path.resolve(appRoot, relativeDirectory, files[index])).rotate().resize({ width: 1600, withoutEnlargement: true }).toColourspace("srgb").webp({ quality: 82 }).toFile(path.join(outputRoot, image.output))));
  manifest.push({ slug, category, sourceCount: files.length, ready, images: gallery.map(({ src, alt, focal }) => ({ src, alt, focal })) });
}
await writeFile(path.join(appRoot, "src", "data", "session-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);

await import('./prepare-collections.mjs');
