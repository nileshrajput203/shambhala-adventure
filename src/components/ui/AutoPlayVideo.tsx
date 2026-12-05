"use client";

import React, { useEffect, useRef, useState } from "react";

interface AutoPlayVideoProps {
  src: string;
  webmSrc?: string;
  type?: string;
  poster?: string;
  muted?: boolean;
  autoPlay?: boolean;
  loop?: boolean;
  preload?: "none" | "metadata" | "auto";
  fadeInOnReady?: boolean;
  ariaLabel?: string;
  className?: string;
}

/**
 * Mobile-safe background/reel video player:
 * - Forces DOM `muted` & `playsInline` properties so iOS/Android Safari never blocks autoplay or shows a play button.
 * - Pauses automatically when scrolled off-screen so multiple videos never lag mobile devices.
 * - Retries play on first touch/scroll if a mobile battery-saver policy paused initial playback.
 * - Prefers MP4/H.264, with WebM as a fallback: some Safari builds stall on WebM and never fire `load`.
 */
export function AutoPlayVideo({
  src,
  webmSrc,
  type,
  poster,
  muted = true,
  autoPlay = true,
  loop = true,
  preload = "metadata",
  fadeInOnReady = false,
  ariaLabel,
  className = "",
}: AutoPlayVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const inViewRef = useRef(true);
  const [frameReady, setFrameReady] = useState(!fadeInOnReady);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.defaultMuted = true;
    el.muted = muted;
  }, [muted]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    el.defaultMuted = true;
    el.muted = muted;
    el.playsInline = true;
    el.setAttribute("muted", "");
    el.setAttribute("playsinline", "");
    el.setAttribute("webkit-playsinline", "");

    const markReady = () => {
      if (fadeInOnReady) setFrameReady(true);
    };

    let readyRafId = 0;
    if (fadeInOnReady && el.readyState >= 2) {
      readyRafId = requestAnimationFrame(markReady);
    }

    const tryPlay = () => {
      if (!autoPlay || !inViewRef.current) return;
      if (el.paused) {
        const p = el.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => null);
        }
      }
    };

    const onLoadedData = () => {
      markReady();
      tryPlay();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          tryPlay();
        } else if (!el.paused) {
          el.pause();
        }
      },
      { rootMargin: "160px" }
    );
    io.observe(el);

    const onGesture = () => {
      tryPlay();
    };

    el.addEventListener("canplay", tryPlay);
    el.addEventListener("loadeddata", onLoadedData);
    el.addEventListener("playing", markReady);
    window.addEventListener("touchstart", onGesture, { passive: true, once: true });
    window.addEventListener("scroll", onGesture, { passive: true, once: true });

    tryPlay();

    return () => {
      if (readyRafId) cancelAnimationFrame(readyRafId);
      io.disconnect();
      el.removeEventListener("canplay", tryPlay);
      el.removeEventListener("loadeddata", onLoadedData);
      el.removeEventListener("playing", markReady);
      window.removeEventListener("touchstart", onGesture);
      window.removeEventListener("scroll", onGesture);
    };
  }, [autoPlay, muted, src, webmSrc, fadeInOnReady]);

  const fadeClass = fadeInOnReady
    ? `transition-opacity duration-500 ${frameReady ? "opacity-100" : "opacity-0"}`
    : "";

  return (
    <video
      ref={videoRef}
      data-autoplay-bg-video
      autoPlay={autoPlay}
      muted={muted}
      loop={loop}
      playsInline
      controls={false}
      disablePictureInPicture
      disableRemotePlayback
      preload={preload}
      poster={poster}
      aria-label={ariaLabel}
      className={`pointer-events-none select-none ${fadeClass} ${className}`}
    >
      <source src={src} type={type ?? (src.endsWith(".mp4") ? "video/mp4" : "video/webm")} />
      {webmSrc && <source src={webmSrc} type="video/webm" />}
    </video>
  );
}
