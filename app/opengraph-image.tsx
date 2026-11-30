import { shareContentType, shareImage, shareSize } from "@/lib/share-image";
import { site } from "@/lib/site";

export const size = shareSize;
export const contentType = shareContentType;
export const alt = `Hi, I’m ${site.author}. A painting of a mountain pass in rural Japan at dusk.`;

export default function OpenGraphImage() {
  return shareImage({ title: `Hi, I’m ${site.author}.`, art: "home" });
}
