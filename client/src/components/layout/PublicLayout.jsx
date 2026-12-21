import React from 'react';
import { Outlet } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import Navbar from './Navbar';
import Footer from './Footer';
import { useSmoothScroll } from '../../hooks/useSmoothScroll';

export const PublicLayout = () => {
  useSmoothScroll();

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative flex flex-col min-h-dvh bg-white text-[#1D1D1F] selection:bg-[#0071E3] selection:text-white">
        <Navbar />
        <main className="flex-1 w-full relative z-10">
          <Outlet />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
};

export default PublicLayout;
