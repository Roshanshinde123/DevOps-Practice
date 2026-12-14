import React from 'react';
import { motion } from 'framer-motion';

const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

let pendingLoginTimestamp = 0;

export function markLoginTransitionPending(): void {
  pendingLoginTimestamp = Date.now();
}

export function isLoginTransitionPending(): boolean {
  return pendingLoginTimestamp > 0 && Date.now() - pendingLoginTimestamp < 4000;
}

export function clearLoginTransitionPending(): void {
  pendingLoginTimestamp = 0;
}

export const PageTransition: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
    className={className}
  >
    {children}
  </motion.div>
);

export const PortalEntrance: React.FC<{
  children: React.ReactNode;
  animateOnMount?: boolean;
  className?: string;
}> = ({ children, animateOnMount = false, className = '' }) => (
  <motion.div
    initial={animateOnMount ? { opacity: 0, y: 12, scale: 0.99 } : false}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.36, ease: EASE_OUT_EXPO }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerGrid: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: 0.045,
          delayChildren: 0.03,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 10, scale: 0.985 },
      visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { duration: 0.26, ease: EASE_OUT_EXPO },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const WarmAmbientBackdrop: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
  >
    <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#A68B65]/[0.07] blur-3xl" />
    <div className="absolute right-[-5rem] top-1/4 h-96 w-96 rounded-full bg-[#52677F]/[0.06] blur-3xl" />
  </div>
);
