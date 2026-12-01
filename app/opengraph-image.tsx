import { shareContentType, shareImage, shareSize } from "@/lib/share-image";
import { shareArt } from "@/lib/share-meta";
import { site } from "@/lib/site";

export const size = shareSize;
export const contentType = shareContentType;
export const alt = shareArt.home.alt;

export default function OpenGraphImage() {
  return shareImage({ title: `Hi, I’m ${site.author}.`, art: "home" });
}
