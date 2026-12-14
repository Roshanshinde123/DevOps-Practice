import React from 'react';
import { motion } from 'framer-motion';
import { PageTransition, WarmAmbientBackdrop } from '@/components/common/MotionPrimitives';

interface AuthSplitLayoutProps {
  children: React.ReactNode;
  dimPhoto?: boolean;
}

/**
 * Shared split-screen Warm Minimal layout for Sign In and Forgot Password views,
 * keeping the campus showcase panel fixed on the left and identically sized cards on the right.
 */
export const AuthSplitLayout: React.FC<AuthSplitLayoutProps> = ({
  children,
  dimPhoto = false,
}) => {
  return (
    <div className="warm-page-bg relative min-h-screen grid grid-cols-1 lg:grid-cols-12">
      <WarmAmbientBackdrop />

      {/* LEFT SECTION: Authentic MITAOE Academic Building Photograph with Upper-Left Banner */}
      <motion.div
        animate={dimPhoto ? { opacity: 0.72, scale: 0.995 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="relative hidden overflow-hidden bg-[#172B4D] lg:block lg:col-span-6 xl:col-span-7"
      >
        <img
          src="/img/campus/mitaoe-building.jpg"
          alt="MIT Academy of Engineering Main Academic Building, Alandi, Pune"
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(155deg, rgba(23,43,77,0.38) 0%, rgba(23,43,77,0.62) 56%, rgba(23,43,77,0.86) 100%)',
          }}
        />
      </motion.div>

      {/* RIGHT SECTION: Identically Sized Auth Card Container */}
      <div className="flex items-center justify-center px-5 py-10 sm:px-8 lg:col-span-6 xl:col-span-5">
        <PageTransition className="w-full max-w-[520px]">{children}</PageTransition>
      </div>
    </div>
  );
};
