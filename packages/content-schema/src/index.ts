import { z } from "zod";

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const publicAssetPathSchema = z.string().regex(/^\/(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[A-Za-z0-9._/-]+$/);

const renditionSchema = z.object({
  src: publicAssetPathSchema,
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  bytes: z.number().int().positive(),
  format: z.enum(["avif", "webp"])
}).strict();

const focalPointSchema = z.object({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100)
}).strict();

const imageSchema = z.object({
  id: z.string().min(1),
  sourcePath: z.string().min(1),
  alt: z.string().trim().min(1).max(300),
  approval: z.enum(["pending", "approved", "rejected"]),
  reviewed: z.boolean(),
  focalPoint: focalPointSchema.optional(),
  renditions: z.array(renditionSchema).min(1)
}).strict();

const filmSchema = z.object({
  provider: z.literal("bunny"),
  videoId: z.string().min(1),
  durationSeconds: z.number().int().positive().max(300),
  posterImageId: z.string().min(1),
  captionsPath: publicAssetPathSchema.optional()
}).strict();

const layoutBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("full"), imageId: z.string().min(1) }).strict(),
  z.object({ type: z.literal("pair"), imageIds: z.tuple([z.string().min(1), z.string().min(1)]) }).strict(),
  z.object({ type: z.literal("offset"), imageIds: z.tuple([z.string().min(1), z.string().min(1)]) }).strict(),
  z.object({ type: z.literal("single"), imageId: z.string().min(1) }).strict(),
  z.object({ type: z.literal("text"), body: z.string().trim().min(1).max(5000) }).strict(),
  z.object({ type: z.literal("film") }).strict(),
  z.object({ type: z.literal("closing"), body: z.string().trim().max(1000).optional() }).strict()
]);

export const projectSchema = z.object({
  schemaVersion: z.literal(2),
  slug: slugSchema,
  title: z.string().trim().min(1).max(160),
  category: z.enum(["wedding", "portrait", "event"]),
  date: z.iso.date(),
  status: z.enum(["draft", "published"]),
  consent: z.object({
    status: z.enum(["pending", "granted", "denied"]),
    scopes: z.array(z.enum(["website", "photos", "film"])),
    identity: z.string().optional(),
    notes: z.string().optional()
  }).strict(),
  coverImageId: z.string().min(1),
  images: z.array(imageSchema),
  film: filmSchema.optional(),
  blocks: z.array(layoutBlockSchema).min(1)
}).strict().superRefine((project, ctx) => {
  const imageById = new Map(project.images.map((image) => [image.id, image]));
  if (imageById.size !== project.images.length) {
    ctx.addIssue({ code: "custom", path: ["images"], message: "Image IDs must be unique." });
  }

  const usedImageIds = new Set([project.coverImageId]);
  for (const [index, block] of project.blocks.entries()) {
    if (block.type === "full" || block.type === "single") usedImageIds.add(block.imageId);
    if (block.type === "pair" || block.type === "offset") {
      if (block.imageIds[0] === block.imageIds[1]) {
        ctx.addIssue({ code: "custom", path: ["blocks", index], message: "Image layouts require distinct images." });
      }
      block.imageIds.forEach((id) => usedImageIds.add(id));
    }
    if (block.type === "film" && !project.film) {
      ctx.addIssue({ code: "custom", path: ["blocks", index], message: "A film block requires a film asset." });
    }
  }
  if (project.film) usedImageIds.add(project.film.posterImageId);

  if (project.film && !project.blocks.some((block) => block.type === "film")) {
    ctx.addIssue({ code: "custom", path: ["film"], message: "A film asset must be referenced by a film block." });
  }

  for (const id of usedImageIds) {
    const image = imageById.get(id);
    if (!image) {
      ctx.addIssue({ code: "custom", path: ["images"], message: `Referenced image "${id}" does not exist.` });
    } else if (project.status === "published" && (image.approval !== "approved" || !image.reviewed)) {
      ctx.addIssue({ code: "custom", path: ["images"], message: `Referenced image "${id}" must be approved and reviewed.` });
    }
  }

  if (project.status === "published") {
    if (project.consent.status !== "granted" || !project.consent.scopes.includes("website")) {
      ctx.addIssue({ code: "custom", path: ["consent"], message: "Published projects require granted website consent." });
    }
    if (!project.consent.scopes.includes("photos")) {
      ctx.addIssue({ code: "custom", path: ["consent", "scopes"], message: "Published project images require photo consent." });
    }
    if (project.film && !project.consent.scopes.includes("film")) {
      ctx.addIssue({ code: "custom", path: ["consent", "scopes"], message: "Published film requires film consent." });
    }
  }
});

export type Project = z.infer<typeof projectSchema>;
export type LayoutBlock = z.infer<typeof layoutBlockSchema>;

const publicImageSchema = z.object({
  id: z.string(),
  alt: z.string(),
  focalPoint: focalPointSchema.optional(),
  renditions: z.array(renditionSchema)
}).strict();

export const publicProjectSchema = z.object({
  schemaVersion: z.literal(2),
  slug: slugSchema,
  title: z.string(),
  category: z.enum(["wedding", "portrait", "event"]),
  date: z.iso.date(),
  coverImageId: z.string(),
  images: z.array(publicImageSchema),
  film: filmSchema.optional(),
  blocks: z.array(layoutBlockSchema)
}).strict().superRefine((project, ctx) => {
  const imageIds = new Set(project.images.map((image) => image.id));
  if (imageIds.size !== project.images.length) {
    ctx.addIssue({ code: "custom", path: ["images"], message: "Image IDs must be unique." });
  }
  const references = new Set([project.coverImageId]);
  for (const [index, block] of project.blocks.entries()) {
    if (block.type === "full" || block.type === "single") references.add(block.imageId);
    if (block.type === "pair" || block.type === "offset") {
      if (block.imageIds[0] === block.imageIds[1]) {
        ctx.addIssue({ code: "custom", path: ["blocks", index], message: "Image layouts require distinct images." });
      }
      block.imageIds.forEach((id) => references.add(id));
    }
    if (block.type === "film" && !project.film) {
      ctx.addIssue({ code: "custom", path: ["blocks", index], message: "A film block requires a film asset." });
    }
  }
  if (project.film) {
    references.add(project.film.posterImageId);
    if (!project.blocks.some((block) => block.type === "film")) {
      ctx.addIssue({ code: "custom", path: ["film"], message: "A film asset must be referenced by a film block." });
    }
  }
  for (const id of references) {
    if (!imageIds.has(id)) {
      ctx.addIssue({ code: "custom", path: ["images"], message: `Referenced image "${id}" does not exist.` });
    }
  }
});

export type PublicProject = z.infer<typeof publicProjectSchema>;

export function toPublicProject(input: unknown): PublicProject {
  const project = projectSchema.parse(input);
  if (project.status !== "published") {
    throw new Error("Draft projects cannot be projected to public content.");
  }

  const visibleIds = new Set([project.coverImageId]);
  for (const block of project.blocks) {
    if (block.type === "full" || block.type === "single") visibleIds.add(block.imageId);
    if (block.type === "pair" || block.type === "offset") block.imageIds.forEach((id) => visibleIds.add(id));
  }
  if (project.film) visibleIds.add(project.film.posterImageId);

  return publicProjectSchema.parse({
    schemaVersion: project.schemaVersion,
    slug: project.slug,
    title: project.title,
    category: project.category,
    date: project.date,
    coverImageId: project.coverImageId,
    images: project.images
      .filter((image) => visibleIds.has(image.id))
      .map(({ id, alt, focalPoint, renditions }) => ({ id, alt, focalPoint, renditions })),
    film: project.film,
    blocks: project.blocks
  });
}

export function assertPublishedSlugUnchanged(previous: unknown, next: unknown): void {
  const priorProject = projectSchema.parse(previous);
  const nextProject = projectSchema.parse(next);
  if (priorProject.status === "published" && priorProject.slug !== nextProject.slug) {
    throw new Error("A published project slug cannot be changed.");
  }
}
