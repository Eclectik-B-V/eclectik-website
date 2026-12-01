import { useEffect, useRef } from "react";

/**
 * Hero background video. Autoplays muted and loops, but some encodings stall on
 * the final frame instead of looping, so a watchdog rewinds it. Paused entirely
 * when the visitor asks for reduced motion.
 */
export default function HeroVideo() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) {
      video.pause();
      return;
    }

    const keepPlaying = () => {
      if (video.duration && isFinite(video.duration) && video.currentTime >= video.duration - 0.05) {
        video.currentTime = 0;
      }
      if (video.paused) {
        video.play().catch(() => {});
      }
    };
    const rewind = () => {
      video.currentTime = 0;
      video.play().catch(() => {});
    };

    video.addEventListener("ended", rewind);
    const timer = window.setInterval(keepPlaying, 500);
    keepPlaying();

    return () => {
      video.removeEventListener("ended", rewind);
      window.clearInterval(timer);
    };
  }, []);

  // Grayscale is baked into the asset, so no CSS filter is needed here.
  return (
    <video
      ref={ref}
      src="/videos/eclectik-hero.mp4"
      poster="/videos/eclectik-hero-poster.jpg"
      autoPlay
      loop
      muted
      playsInline
      aria-hidden="true"
      tabIndex={-1}
      className="absolute inset-0 w-full h-full object-cover"
    />
  );
}
