import { shareContentType, shareImage, shareSize } from "@/lib/share-image";
import { shareArt } from "@/lib/share-meta";

export const size = shareSize;
export const contentType = shareContentType;
export const alt = shareArt.work.alt;

export default function OpenGraphImage() {
  return shareImage({ title: "Give me a job you do every Monday.", art: "work" });
}
