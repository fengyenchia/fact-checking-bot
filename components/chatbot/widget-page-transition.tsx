"use client";

import { motion, useIsPresent, useReducedMotion } from "motion/react";
import { useLayoutEffect, type ReactNode } from "react";

export function WidgetPageTransition({ children, onReady, result = false }: {
  children: ReactNode;
  onReady: () => void;
  result?: boolean;
}) {
  const isPresent = useIsPresent();
  const reducedMotion = useReducedMotion();

  useLayoutEffect(() => {
    if (isPresent) onReady();
  }, [isPresent, onReady]);

  return (
    <motion.div
      className="flex min-h-0 flex-1 flex-col"
      inert={!isPresent}
      initial={reducedMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0, transition: { duration: reducedMotion ? 0 : result ? 0.25 : 0.28, ease: "easeOut" } }}
      exit={{ opacity: 0, y: reducedMotion ? 0 : -3, transition: { duration: reducedMotion ? 0 : 0.12, ease: "easeIn" } }}
    >
      {children}
    </motion.div>
  );
}
