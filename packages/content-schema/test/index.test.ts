import assert from "node:assert/strict";
import test from "node:test";
import { assertPublishedSlugUnchanged, projectSchema, publicProjectSchema, toPublicProject } from "../src/index.ts";

const project = {
  schemaVersion: 2,
  slug: "sample-wedding",
  title: "Fictional Sample Wedding",
  category: "wedding",
  date: "2026-05-12",
  status: "published",
  consent: {
    status: "granted",
    scopes: ["website", "photos"],
    identity: "Private fictional identity",
    notes: "Private fictional consent note"
  },
  coverImageId: "image-1",
  images: [
    {
      id: "image-1",
      sourcePath: "/incoming/private-original.tif",
      alt: "Fictional garden ceremony",
      approval: "approved",
      reviewed: true,
      focalPoint: { x: 50, y: 12 },
      renditions: [{ src: "/media/image-1-640.avif", width: 640, height: 426, bytes: 32000, format: "avif" }]
    },
    {
      id: "image-2",
      sourcePath: "/incoming/private-original-2.tif",
      alt: "Fictional garden reception",
      approval: "approved",
      reviewed: true,
      renditions: [{ src: "/media/image-2-640.avif", width: 640, height: 426, bytes: 32000, format: "avif" }]
    },
    {
      id: "rejected-image",
      sourcePath: "/incoming/rejected-private-original.tif",
      alt: "Rejected fictional image",
      approval: "rejected",
      reviewed: true,
      renditions: [{ src: "/media/rejected.avif", width: 640, height: 426, bytes: 32000, format: "avif" }]
    }
  ],
  blocks: [
    { type: "pair", imageIds: ["image-1", "image-2"] },
    { type: "text", body: "Fictional sample copy." }
  ]
} as const;

test("validates schema version, categories, dates, and layout union", () => {
  assert.equal(projectSchema.parse(project).schemaVersion, 2);
  assert.equal(projectSchema.safeParse({ ...project, date: "not-a-date" }).success, false);
  assert.equal(projectSchema.safeParse({ ...project, category: "sports" }).success, false);
});

test("projects only approved public fields and referenced images", () => {
  const publicProject = toPublicProject(project);
  const serialized = JSON.stringify(publicProject);
  assert.equal(publicProject.images.length, 2);
  assert.deepEqual(publicProject.images[0]?.focalPoint, { x: 50, y: 12 });
  assert.equal("sourcePath" in publicProject.images[0]!, false);
  assert.equal(serialized.includes("Private fictional"), false);
  assert.equal(serialized.includes("rejected-image"), false);
});

test("blocks unapproved image references and non-public drafts", () => {
  const unapproved = {
    ...project,
    images: project.images.map((image) => image.id === "image-1" ? { ...image, approval: "pending" } : image)
  };
  assert.equal(projectSchema.safeParse(unapproved).success, false);
  const draft = { ...unapproved, status: "draft" };
  assert.equal(projectSchema.safeParse(draft).success, true);
  assert.throws(() => toPublicProject(draft), /Draft projects/);
});

test("blocks invalid pair layouts and film outside the consent/duration gate", () => {
  const badPair = { ...project, blocks: [{ type: "pair", imageIds: ["image-1"] }] };
  assert.equal(projectSchema.safeParse(badPair).success, false);

  const filmProject = {
    ...project,
    consent: { ...project.consent, scopes: ["website", "photos", "film"] },
    film: { provider: "bunny", videoId: "fictional-video", durationSeconds: 301, posterImageId: "image-1" },
    blocks: [...project.blocks, { type: "film" }]
  };
  assert.equal(projectSchema.safeParse(filmProject).success, false);

  const missingFilmConsent = {
    ...filmProject,
    consent: { ...project.consent, scopes: ["website", "photos"] },
    film: { provider: "bunny", videoId: "fictional-video", durationSeconds: 30, posterImageId: "image-1" }
  };
  assert.equal(projectSchema.safeParse(missingFilmConsent).success, false);

  const repeatedImage = { ...project, blocks: [{ type: "pair", imageIds: ["image-1", "image-1"] }] };
  assert.equal(projectSchema.safeParse(repeatedImage).success, false);
});

test("rejects missing image references in authoring and public projects", () => {
  const missingReference = { ...project, blocks: [{ type: "single", imageId: "missing-image" }] };
  assert.equal(projectSchema.safeParse(missingReference).success, false);

  const publicProject = toPublicProject(project);
  assert.equal(publicProjectSchema.safeParse({ ...publicProject, coverImageId: "missing-image" }).success, false);
});

test("keeps a published slug immutable", () => {
  assert.throws(() => assertPublishedSlugUnchanged(project, { ...project, slug: "renamed-wedding" }), /cannot be changed/);
});

test('supports portrait projects without weakening publication consent', () => {
  assert.equal(toPublicProject({ ...project, category: 'portrait' }).category, 'portrait');
  assert.throws(() => toPublicProject({ ...project, category: 'portrait', consent: { status: 'pending', scopes: [] } }));
});

test('enforces focal point bounds for authoring and public content', () => {
  for (const focalPoint of [{ x: -1, y: 50 }, { x: 50, y: 101 }]) {
    assert.equal(projectSchema.safeParse({ ...project, images: project.images.map(image => ({ ...image, focalPoint })) }).success, false);
    const projected = toPublicProject(project);
    assert.equal(publicProjectSchema.safeParse({ ...projected, images: projected.images.map(image => ({ ...image, focalPoint })) }).success, false);
  }
});
