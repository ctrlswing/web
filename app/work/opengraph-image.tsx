import { shareContentType, shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = shareContentType;
export const alt = "Give me a job you do every Monday. A painting of a harbor road in Japan at sunrise.";

export default function OpenGraphImage() {
  return shareImage({ title: "Give me a job you do every Monday.", art: "work" });
}
