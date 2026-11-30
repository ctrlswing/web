// Progressive blur pinned to the top edge. Decoration only.
export function EdgeBlur({ bottom = false }: { bottom?: boolean }) {
  return (
    <div className={bottom ? "qp-edge-blur qp-bottom" : "qp-edge-blur"} aria-hidden="true">
      <i />
      <i />
    </div>
  );
}
