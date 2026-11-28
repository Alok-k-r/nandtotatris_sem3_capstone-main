'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface IntroTransitionProps {
  isVisible: boolean;
  reducedMotion: boolean;
  isSkipping: boolean;
  onExitComplete: () => void;
  children: React.ReactNode;
}

export default function IntroTransition({
  isVisible,
  reducedMotion,
  isSkipping,
  onExitComplete,
  children,
}: IntroTransitionProps) {
  return (
    <AnimatePresence mode="wait" onExitComplete={onExitComplete}>
      {isVisible && (
        <motion.div
          key="capstone-intro-curtain"
          role="dialog"
          aria-modal="true"
          aria-label="Hack Logic Lab Boot Sequence"
          initial={reducedMotion ? { opacity: 0 } : { y: '0%', opacity: 1 }}
          animate={reducedMotion ? { opacity: 1 } : { y: '0%', opacity: 1 }}
          exit={
            reducedMotion
              ? {
                  opacity: 0,
                  transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                }
              : {
                  y: '-100%',
                  transition: {
                    duration: isSkipping ? 0.35 : 0.72,
                    ease: [0.76, 0, 0.24, 1],
                  },
                }
          }
          transition={
            reducedMotion
              ? { duration: 0.25, ease: 'easeOut' }
              : { duration: 0.35 }
          }
          className="fixed inset-0 z-[100] bg-console overflow-hidden border-b-2 border-signal-orange shadow-2xl will-change-transform"
        >
          <motion.div
            className="w-full h-full"
            initial={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : {
                    opacity: 0.2,
                    scale: 0.98,
                    y: -16,
                    transition: {
                      duration: isSkipping ? 0.25 : 0.5,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  }
            }
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
