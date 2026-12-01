import { site } from "./site";

// The share pictures that pages without their own opengraph-image borrow, with their alt
// text (also used by the image routes themselves, so the two never drift apart).
export const shareArt = {
  home: { url: "/opengraph-image", alt: `Hi, I’m ${site.author}. A painting of a mountain pass in rural Japan at dusk.` },
  work: { url: "/work/opengraph-image", alt: "Give me a job you do every Monday. A painting of a harbor road in Japan at sunrise." },
};
