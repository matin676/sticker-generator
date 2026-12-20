/**
 * Shared motion tokens matching src/styles/motion.css for Framer Motion controls.
 */
export const MOTION_DURATIONS = {
  press: 0.14,
  settle: 0.24,
  reveal: 0.2,
};

export const MOTION_EASINGS = {
  press: [0.2, 0.9, 0.3, 1],
  settle: [0.22, 1, 0.36, 1],
  reveal: [0.22, 1, 0.36, 1],
};

export const MOTION_TRANSITIONS = {
  press: {
    duration: MOTION_DURATIONS.press,
    ease: MOTION_EASINGS.press,
  },
  settle: {
    duration: MOTION_DURATIONS.settle,
    ease: MOTION_EASINGS.settle,
  },
  reveal: {
    duration: MOTION_DURATIONS.reveal,
    ease: MOTION_EASINGS.reveal,
  },
  instant: {
    duration: 0,
  },
};
