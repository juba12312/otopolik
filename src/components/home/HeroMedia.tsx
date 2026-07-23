"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { PauseIcon, PlayIcon } from "lucide-react";

/**
 * Hero arka plan videosu (lüks sedan kabin / paspas).
 * Chrome/Safari autoplay için muted + playsInline property şart.
 * prefers-reduced-motion UI animasyonlarını keser; sessiz dekoratif
 * hero videosunu engellemez (Windows'ta sık açık kalır).
 */
export default function HeroMedia() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    
    // Ensure video properties for autoplay are set
    video.muted = true;
    
    const playPromise = video.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => setPlaying(true))
        .catch(() => {
          // Autoplay was prevented
          setPlaying(false);
        });
    }
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || failed) return;
    if (video.paused) {
      video.muted = true;
      void video
        .play()
        .then(() => setPlaying(true))
        .catch(() => undefined);
    } else {
      video.pause();
      setPlaying(false);
    }
  };

  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <Image
        src="/media/hero-poster.jpg"
        alt=""
        aria-hidden="true"
        priority
        width={1920}
        height={1080}
        className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
          failed || !playing ? "opacity-90" : "opacity-0"
        }`}
      />
      <video
        ref={videoRef}
        src="/media/hero-video.mp4?v=2"
        poster="/media/hero-poster.jpg?v=2"
        muted
        loop
        playsInline
        autoPlay
        preload="auto"
        tabIndex={-1}
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        className={`hero-media-video absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
          failed ? "opacity-0" : "opacity-90"
        }`}
      />
      {!failed ? (
        <button
          type="button"
          onClick={togglePlay}
          className="absolute bottom-4 right-4 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/35 bg-black/55 text-white backdrop-blur-sm transition hover:border-white/70 hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          aria-label={playing ? "Videoyu duraklat" : "Videoyu oynat"}
        >
          {playing ? (
            <PauseIcon className="h-4 w-4" aria-hidden="true" />
          ) : (
            <PlayIcon className="h-4 w-4 fill-current" aria-hidden="true" />
          )}
        </button>
      ) : null}
    </div>
  );
}
