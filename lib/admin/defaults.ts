import type { PerfumeInput } from "./types";

export const emptyPerfume: PerfumeInput = {
  name: "", slug: "", collectionId: "", tagline: "", description: "", story: "", inspiration: "", noseNote: "",
  gender: "", volume: "", family: [], hasPyramid: true, notes: { top: [], heart: [], base: [] }, accords: [],
  ratings: { sweetness: "", freshness: "", woodiness: "", intensity: "", longevity: "", projection: "" },
  extraRatings: [], seasons: [], occasion: [], mainImage: "", galleryImages: [], isLimited: false, isFeatured: false, status: "draft",
};

