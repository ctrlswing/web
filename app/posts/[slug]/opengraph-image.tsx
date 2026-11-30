import { getPost, posts } from "@/lib/posts";
import { shareContentType, shareImage, shareSize } from "@/lib/share-image";

export const size = shareSize;
export const contentType = shareContentType;
export const alt = "A post on ctrlswing.com, over a painting of a valley town in Japan at dusk.";
export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export default async function OpenGraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const post = getPost((await params).slug);
  return shareImage({ title: post?.title ?? "ctrlswing.com", art: "posts" });
}
