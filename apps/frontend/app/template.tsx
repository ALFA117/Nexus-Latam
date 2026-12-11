'use client';

import { motion, AnimatePresence, MotionConfig } from 'framer-motion';

export default function Template({ children }: { children: React.ReactNode }) {
  /* reducedMotion="user": when the visitor asks the OS for less motion, the
     page and FadeIn/SlideIn/ScaleIn entrances keep their fade but skip the
     slide and scale. */
  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </MotionConfig>
  );
}
