import gsap from 'gsap';
import { useLayoutEffect, useRef, useState } from 'react';

export interface PreloaderProps {
  /** Primary heading displayed during the post-login curtain reveal. */
  title?: string;
  /** Supporting institutional subtitle beneath the primary heading. */
  subtitle?: string;
  /** Optional callback fired once the curtain sweep completes. */
  onComplete?: () => void;
}

/**
 * MITAOE Warm Minimal GSAP curtain preloader triggered after successful authentication.
 * Scales out the welcome text while sweeping a curved navy curtain upward to reveal the workspace.
 */
export default function Preloader({
  title = 'Getting Ready...',
  subtitle = 'Preparing your MITAOE Placement Workspace',
  onComplete,
}: PreloaderProps) {
  const loaderRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    let animationFrame: number;

    const checkReady = () => {
      if (document.readyState === 'complete') {
        setLoaded(true);
      } else {
        animationFrame = requestAnimationFrame(checkReady);
      }
    };

    checkReady();
    return () => cancelAnimationFrame(animationFrame);
  }, []);

  useLayoutEffect(() => {
    if (!loaded || !loaderRef.current || !textRef.current) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.inOut' },
        onComplete: () => {
          if (loaderRef.current) {
            gsap.set(loaderRef.current, {
              pointerEvents: 'none',
              display: 'none',
            });
          }
          onCompleteRef.current?.();
        },
      });

      if (reduceMotion) {
        tl.to(loaderRef.current, { opacity: 0, duration: 0.4, delay: 0.2 });
      } else {
        tl.to(textRef.current, { scale: 5, opacity: 0, duration: 0.75, delay: 0.3 });
        tl.to(
          loaderRef.current,
          {
            y: '-105%',
            borderBottomLeftRadius: '50% 20%',
            borderBottomRightRadius: '50% 20%',
            duration: 0.95,
          },
          '<0.08'
        );
      }
    }, loaderRef);

    return () => ctx.revert();
  }, [loaded]);

  return (
    <div
      ref={loaderRef}
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center px-6 text-center shadow-2xl"
      style={{
        background: 'linear-gradient(155deg, #12213D 0%, #172B4D 58%, #223B66 100%)',
        transform: 'translateY(0%)',
        borderBottomLeftRadius: '0%',
        borderBottomRightRadius: '0%',
      }}
    >
      <div ref={textRef} className="max-w-lg select-none">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#D8C3A5]">
          MIT Academy of Engineering • Placement Portal
        </p>
        <div className="mt-2.5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
          {title}
        </div>
        <p className="mt-2 text-sm font-medium text-[#E4DED3]/90 animate-pulse">{subtitle}</p>
      </div>
    </div>
  );
}
