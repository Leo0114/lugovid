/**
 * Shared imagery. Swap the import below to change the backdrop of every
 * <PageHero> at once; pages can still pass their own `image`, or
 * `image={false}` for the plain (no photo) variant.
 */
import pageHero from "@/assets/can.webp";

export const PAGE_HERO_IMAGE: ImageMetadata = pageHero;
/** Focal point of the photo, as CSS `object-position`. The dog sits right. */
export const PAGE_HERO_POSITION = "72% 40%";
