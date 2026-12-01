import type { Metadata } from "next";
import { shareArt } from "./share-meta";
import { site } from "./site";

// A page's metadata. The browser tab gets "Title · Jackson" (the layout's title template),
// but a shared link shows the page's title alone: feeds already print the domain under it
// (Quiet Page ShareImage). A page without its own opengraph-image names the picture it
// borrows in `share`, because setting openGraph here stops Next inheriting the parent's.
type Options = Omit<Metadata, "title" | "description"> & {
  title: string;
  description?: string;
  share?: keyof typeof shareArt;
};

export function pageMetadata({ title, description, share, ...rest }: Options): Metadata {
  const images = share
    ? [{ ...shareArt[share], width: 1200, height: 630, type: "image/jpeg" }]
    : undefined;
  const card = { title, description: description ?? site.description, ...(images && { images }) };
  return {
    title,
    ...(description && { description }),
    openGraph: card,
    twitter: { card: "summary_large_image", ...card },
    ...rest,
  };
}
