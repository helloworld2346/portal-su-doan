import React, { useEffect, useState } from 'react';
import { LuArrowUp } from 'react-icons/lu';

export const BackToTopButton: React.FC = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 320);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      title="Lên đầu trang"
      aria-label="Cuộn lên đầu trang"
      className={`fixed right-6 bottom-6 z-40 w-11 h-11 rounded-full bg-primary hover:bg-primary-dark text-white shadow-lg border border-white/25 flex items-center justify-center transition-all duration-200 ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-3 pointer-events-none'
      }`}
    >
      <LuArrowUp className="w-5 h-5" />
    </button>
  );
};
