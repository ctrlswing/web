import Link from "next/link";

// Only the legal links. Nothing else belongs here.
export function Footer() {
  return (
    <footer className="qp-footer">
      <div>
        <nav aria-label="Legal">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
