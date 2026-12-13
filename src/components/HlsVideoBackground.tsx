import React, { useEffect, useRef, useState } from 'react';
import type HlsType from 'hls.js';
import { useMotionPref } from './MotionPrefProvider';

interface HlsVideoBackgroundProps {
  /**
   * Optional HLS playlist. Only pass a URL whose playback policy is public: a
   * signed Mux playback ID answers 403 to every visitor, and the native-Safari
   * branch below cannot read that error before the element has already failed.
   */
  hlsSource?: string;
  /**
   * Progressive file played when HLS is absent, unsupported or fails. Kept
   * required in practice: without it a failed HLS load leaves a black panel,
   * which is what the ambient sections look like when this is left out.
   */
  fallbackSource?: string;
  /** A still frame shown before the first frame decodes. */
  poster?: string;
  className?: string;
  style?: React.CSSProperties;
  flipVertical?: boolean;
}

// No default source on purpose. Both ambient sections used to inherit a Mux
// playback ID that was never public, so every visit to either one opened a 403
// and then fell back — and Safari, which plays HLS natively, had no fallback at
// all. The sources are now self-hosted in public/video, passed explicitly.
export const HlsVideoBackground: React.FC<HlsVideoBackgroundProps> = ({
  hlsSource,
  fallbackSource,
  poster,
  className = '',
  style,
  flipVertical = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const { reduced } = useMotionPref();

  useEffect(() => {
    const target = containerRef.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '200px' }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Reduced motion: never start the stream. The footer keeps its own backdrop,
    // and pulling a video the visitor asked not to see is exactly the waste this
    // component was written to avoid elsewhere. The poster still paints, so the
    // section keeps its texture without a single byte of it moving.
    if (!isVisible || reduced) return;

    const video = videoRef.current;
    if (!video) return;

    let hls: HlsType | null = null;
    let cancelled = false;
    let usingFallback = false;

    const playFallback = () => {
      if (!fallbackSource || usingFallback) return;
      usingFallback = true;
      video.src = fallbackSource;
      video.play().catch(() => {});
    };

    // Safari reports native HLS support, so it never loads hls.js. That path used
    // to set the playlist and return, which meant an unreachable playlist left a
    // blank panel with no recovery. The element's own error event now hands it to
    // the mp4, the same as a fatal hls.js error does below.
    if (hlsSource && video.canPlayType('application/vnd.apple.mpegurl')) {
      const onNativeError = () => playFallback();
      video.addEventListener('error', onNativeError);
      video.src = hlsSource;
      video.play().catch(() => {});
      return () => {
        cancelled = true;
        video.removeEventListener('error', onNativeError);
      };
    }

    if (!hlsSource) {
      playFallback();
      return () => {
        cancelled = true;
      };
    }

    void (async () => {
      try {
        const { default: Hls } = await import('hls.js');
        if (cancelled) return;

        if (!Hls.isSupported()) {
          playFallback();
          return;
        }

        hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        });

        hls.loadSource(hlsSource);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          video.play().catch(() => {});
        });

        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) {
            hls?.destroy();
            hls = null;
            playFallback();
          }
        });
      } catch {
        if (!cancelled) playFallback();
      }
    })();

    return () => {
      cancelled = true;
      if (hls) {
        hls.destroy();
      }
    };
  }, [isVisible, hlsSource, fallbackSource, reduced]);

  if (!hlsSource && !fallbackSource) return null;

  const frame = `absolute min-w-full min-h-full object-cover pointer-events-none transform-gpu ${
    flipVertical ? 'scale-y-[-1]' : ''
  } ${className}`;

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none">
      {reduced ? (
        // Reduced motion keeps the still frame and drops the stream entirely: the
        // section still has its texture, and the visitor's preference costs them
        // no video bytes at all.
        poster ? <img src={poster} alt="" aria-hidden="true" className={frame} style={style} /> : null
      ) : (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          poster={poster}
          className={frame}
          style={style}
        />
      )}
    </div>
  );
};
