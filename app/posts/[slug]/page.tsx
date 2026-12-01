import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/Page";
import { pageMetadata } from "@/lib/meta";
import { formatDate, getPost, posts } from "@/lib/posts";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => posts.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  return post ? pageMetadata({ title: post.title }) : {};
}

export default async function PostPage({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  return (
    <Page nav={null}>
      <article className="qp-prose">
        <header>
          <h1 className="qp-heading">{post.title}</h1>
          <time className="qp-date" dateTime={post.date}>{formatDate(post.date)}</time>
        </header>
        {post.body}
      </article>
    </Page>
  );
}
