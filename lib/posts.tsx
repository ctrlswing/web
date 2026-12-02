import type { ReactNode } from "react";

// Posts live here (title, ISO yyyy-mm-dd date, ReactNode body).
// Posts may use Figure, Video, and Audio from "@/components/Media".
export type Post = {
  slug: string;
  title: string;
  date: string; // ISO yyyy-mm-dd
  body: ReactNode;
};

export const posts: Post[] = [];

export const sortedPosts = () => [...posts].sort((a, b) => b.date.localeCompare(a.date));

export function postsByYear() {
  const groups = new Map<string, Post[]>();
  for (const p of sortedPosts()) {
    const y = p.date.slice(0, 4);
    groups.set(y, [...(groups.get(y) ?? []), p]);
  }
  return [...groups.entries()];
}

export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

// Dates in words: "November 24, 2026". Parsed as UTC so the day never shifts.
export const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
