import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";

interface TextRotateProps {
  words: string[];
  className?: string;
  interval?: number;
}

export function TextRotate({
  words,
  className,
  interval = 2800,
}: TextRotateProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const rotate = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % words.length);
  }, [words.length]);

  useEffect(() => {
    const timer = setInterval(rotate, interval);
    return () => clearInterval(timer);
  }, [rotate, interval]);

  return (
    <span
      className={cn(
        "relative inline-flex overflow-hidden align-baseline",
        className
      )}
    >
      <AnimatePresence mode="popLayout">
        <motion.span
          key={words[currentIndex]}
          initial={{ y: "100%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "-100%", opacity: 0, filter: "blur(6px)" }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 24,
            mass: 0.9,
          }}
          className="inline-block"
        >
          {words[currentIndex]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
