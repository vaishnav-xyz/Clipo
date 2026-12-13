import { useState, useEffect } from 'react';

/**
 * WeMakeDevs-style glowing scroll progress line.
 * Fixed at the very top of the viewport (top: 0), dynamically expanding
 * with a glowing laser gradient as the user scrolls.
 */
export default function ScrollProgressLine() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop;
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      const progress = Math.min(Math.max(scrollY / totalScroll, 0), 1);
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      className="wemake-scroll-line"
      style={{
        transform: `scaleX(${scrollProgress})`,
      }}
      aria-hidden="true"
    />
  );
}
