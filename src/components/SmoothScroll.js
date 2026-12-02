"use client";

import { useEffect } from "react";

/**
 * Lightweight Lenis-style wheel smoothing.
 * Native touch, keyboard, scrollbar and reduced-motion scrolling remain native.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    let targetY = window.scrollY;
    let currentY = window.scrollY;
    let frame = 0;

    const stop = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const animate = () => {
      currentY += (targetY - currentY) * 0.12;

      if (Math.abs(targetY - currentY) < 0.5) {
        currentY = targetY;
        window.scrollTo(0, currentY);
        stop();
        return;
      }

      window.scrollTo(0, currentY);
      frame = window.requestAnimationFrame(animate);
    };

    const onWheel = (event) => {
      // Keep browser zoom, horizontal gestures and nested scroll areas untouched.
      if (
        event.ctrlKey ||
        event.metaKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        event.deltaY === 0
      ) return;

      const target = event.target;
      if (
        target instanceof Element &&
        target.closest(
          'input, textarea, select, [contenteditable="true"], [data-native-scroll]'
        )
      ) return;

      event.preventDefault();
      targetY = Math.max(
        0,
        Math.min(
          document.documentElement.scrollHeight - window.innerHeight,
          targetY + event.deltaY
        )
      );

      if (!frame) {
        currentY = window.scrollY;
        frame = window.requestAnimationFrame(animate);
      }
    };

    const onScroll = () => {
      if (!frame) {
        targetY = window.scrollY;
        currentY = window.scrollY;
      }
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      stop();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return null;
}
