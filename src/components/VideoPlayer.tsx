import React, { useState } from 'react';

interface VideoPlayerProps {
  driveFileId?: string;
  embedUrl: string;
  title: string;
  className?: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  driveFileId,
  embedUrl,
  title,
  className = 'w-full h-full',
}) => {
  const [useIframeFallback, setUseIframeFallback] = useState(false);

  const directStreamUrl = driveFileId
    ? `https://drive.google.com/uc?export=download&confirm=1&id=${encodeURIComponent(driveFileId)}`
    : null;

  if (directStreamUrl && !useIframeFallback) {
    return (
      <video
        src={directStreamUrl}
        title={title}
        controls
        playsInline
        preload="metadata"
        className={`${className} object-cover bg-black`}
        onError={() => setUseIframeFallback(true)}
      >
        Your browser does not support HTML5 video streaming.
      </video>
    );
  }

  return (
    <iframe
      src={embedUrl}
      title={title}
      allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
      allowFullScreen
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      className={`${className} border-0 object-contain bg-black`}
    />
  );
};
