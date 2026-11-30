interface VideoPanelProps {
  src: string;
}

export default function VideoPanel({ src }: VideoPanelProps) {
  if (!src) {
    return (
      <div className="home-video home-video-empty" aria-hidden="true">
        <i className="bi bi-play-circle" />
      </div>
    );
  }

  return (
    <div className="home-video" aria-hidden="true">
      <video
        src={src}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        tabIndex={-1}
        disablePictureInPicture
      />
    </div>
  );
}