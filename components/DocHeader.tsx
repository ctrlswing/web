import { formatDate } from "@/lib/posts";

// Title and "Last updated" line for legal and reference pages (PostHeader's Documents variant).
export function DocHeader({ title, updated }: { title: string; updated: string }) {
  return (
    <header>
      <h1 className="qp-heading">{title}</h1>
      <time className="qp-date" dateTime={updated}>
        Last updated {formatDate(updated)}
      </time>
    </header>
  );
}
