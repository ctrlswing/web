import { shareContentType, shareImage, shareSize } from "@/lib/share-image";
import { shareArt } from "@/lib/share-meta";

export const size = shareSize;
export const contentType = shareContentType;
export const alt = shareArt.work.alt;

export default function OpenGraphImage() {
  return shareImage({ title: "Search ads audit", art: "work" });
}
