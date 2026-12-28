import { useEffect } from "react";
import { motion, useSpring, useMotionValue } from "framer-motion";

export function ReadingProgress() {
  const progress = useMotionValue(0);
  const scaleX = useSpring(progress, { stiffness: 200, damping: 30 });

  useEffect(() => {
    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? scrollTop / docHeight : 0;
      progress.set(Math.min(1, Math.max(0, pct)));
    };

    window.addEventListener("scroll", update, { passive: true });
    update();
    return () => window.removeEventListener("scroll", update);
  }, [progress]);

  return (
    <motion.div
      className="fixed top-0 left-0 right-0 h-[3px] bg-amber-500 z-[60] origin-left"
      style={{ scaleX }}
    />
  );
}
