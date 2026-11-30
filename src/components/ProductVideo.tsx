interface ProductVideoProps {
  src: string;
  className?: string;
}

const getYouTubeEmbedUrl = (source: string): string | null => {
  try {
    const url = new URL(source);
    const hostname = url.hostname.replace(/^www\./, "");
    let videoId = "";

    if (hostname === "youtu.be") {
      videoId = url.pathname.split("/").filter(Boolean)[0] ?? "";
    } else if (hostname === "youtube.com" || hostname === "m.youtube.com") {
      videoId = url.searchParams.get("v") ?? "";

      if (!videoId) {
        const [, route, id] = url.pathname.split("/");
        if (["embed", "shorts", "live"].includes(route)) videoId = id ?? "";
      }
    }

    return /^[\w-]{11}$/.test(videoId)
      ? `https://www.youtube-nocookie.com/embed/${videoId}`
      : null;
  } catch {
    return null;
  }
};

export default function ProductVideo({ src, className = "" }: ProductVideoProps) {
  const embedUrl = getYouTubeEmbedUrl(src);

  if (embedUrl) {
    return (
      <iframe
        className={`${className} product-video-embed`.trim()}
        src={embedUrl}
        title="Video sản phẩm"
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    );
  }

  return (
    <video className={className} controls preload="metadata" src={src}>
      Trình duyệt không hỗ trợ phát video.
    </video>
  );
}
