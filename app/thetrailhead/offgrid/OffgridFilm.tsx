"use client";

import { useEffect, useRef, useState } from "react";

export default function OffgridFilm() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const interacted = useRef(false);
  const [needsSound, setNeedsSound] = useState(true);
  const [playing, setPlaying] = useState(false);

  function sync() {
    const video = videoRef.current;
    if (!video) return;
    setNeedsSound(video.muted || video.volume === 0 || video.paused);
    setPlaying(!video.paused);
  }

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let active = true;

    video.muted = false;
    video.play().catch(async () => {
      if (!active || interacted.current) return;
      video.muted = true;
      try { await video.play(); } catch { /* Manual play remains available. */ }
    }).finally(() => {
      if (active) sync();
    });

    return () => { active = false; };
  }, []);

  function enableSound() {
    const video = videoRef.current;
    if (!video) return;
    interacted.current = true;
    video.muted = false;
    if (video.volume === 0) video.volume = 1;
    video.play().then(sync).catch(sync);
  }

  return (
    <section className="og-launch-film" aria-label="The Trailhead: Offgrid launch film">
      <video
        ref={videoRef}
        className="og-launch-video"
        autoPlay
        loop
        playsInline
        controls
        preload="metadata"
        poster="/offgrid-assets/launch-film-poster.jpg"
        aria-label="The Trailhead: Offgrid cinematic trailer"
        onPlay={sync}
        onPause={sync}
        onVolumeChange={sync}
      >
        <source src="/offgrid-assets/launch-film.mp4" type="video/mp4" />
      </video>
      {needsSound && (
        <button className="og-film-sound" type="button" onClick={enableSound}>
          {playing ? "Enable sound" : "Play with sound"}
        </button>
      )}
    </section>
  );
}