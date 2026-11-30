// Media for posts: images, video and audio, all as Quiet Page figures.
// Leave `src` empty to draw a labeled placeholder while drafting.

type Caption = { caption?: string };

function Placeholder({ label, ratio }: { label: string; ratio?: string }) {
  return (
    <div className="qp-media cs-placeholder" style={ratio ? { aspectRatio: ratio } : undefined} role="img" aria-label={label}>
      <span>{label}</span>
    </div>
  );
}

export function Figure({ src, alt, caption, width, height }: Caption & { src?: string; alt: string; width?: number; height?: number }) {
  return (
    <figure className="qp-figure cs-figure">
      {src ? <img src={src} alt={alt} width={width} height={height} loading="lazy" /> : <Placeholder label={`Image: ${alt}`} ratio="16 / 10" />}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

// YouTube by id (privacy-enhanced domain), or a self-hosted file by src.
export function Video({ youtubeId, src, title, caption }: Caption & { youtubeId?: string; src?: string; title: string }) {
  let media;
  if (youtubeId) {
    media = (
      <iframe
        className="qp-media cs-video"
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
        title={title}
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    );
  } else if (src) {
    media = <video className="qp-media cs-video" src={src} controls preload="metadata" playsInline aria-label={title} />;
  } else {
    media = <Placeholder label={`Video: ${title}`} ratio="16 / 9" />;
  }
  return (
    <figure className="qp-figure cs-figure">
      {media}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

export function Audio({ src, title, caption }: Caption & { src?: string; title: string }) {
  return (
    <figure className="qp-figure cs-figure cs-audio">
      {src ? <audio src={src} controls preload="metadata" aria-label={title} /> : <Placeholder label={`Audio: ${title}`} />}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
