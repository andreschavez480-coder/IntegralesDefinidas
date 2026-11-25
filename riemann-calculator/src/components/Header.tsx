import React, { useRef, useState, useEffect } from 'react';

export type TabType = 'riemann' | 'indefinite' | 'help';

interface HeaderProps {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, setActiveTab }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [indicatorStyle, setIndicatorStyle] = useState<{
    left: number;
    width: number;
    opacity: number;
  }>({ left: 0, width: 0, opacity: 0 });

  const buttonRefs = useRef<{ [key in TabType]?: HTMLButtonElement | null }>({});

  const updateIndicator = () => {
    const activeEl = buttonRefs.current[activeTab];
    const container = containerRef.current;
    if (activeEl && container) {
      const containerRect = container.getBoundingClientRect();
      const activeRect = activeEl.getBoundingClientRect();
      setIndicatorStyle({
        left: activeRect.left - containerRect.left,
        width: activeRect.width,
        opacity: 1,
      });
    }
  };

  useEffect(() => {
    updateIndicator();
  }, [activeTab]);

  useEffect(() => {
    window.addEventListener('resize', updateIndicator);
    return () => window.removeEventListener('resize', updateIndicator);
  }, [activeTab]);

  return (
    <header className="w-full bg-[#0e0e10]/80 border-b border-white/[0.06] backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 sm:h-18 flex items-center justify-center">
        <nav
          ref={containerRef}
          aria-label="Selección de módulo"
          className="relative inline-flex items-center bg-zinc-900/80 p-1.5 rounded-2xl border border-white/[0.08] shadow-[0_4px_20px_rgba(0,0,0,0.5),inset_0_1px_0_0_rgba(255,255,255,0.06)] max-w-full overflow-x-auto scrollbar-none"
        >
          <div
            className="absolute top-1.5 bottom-1.5 bg-zinc-800 rounded-xl shadow-[0_2px_8px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.12)] border border-white/[0.1] transition-all duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] pointer-events-none"
            style={{
              transform: `translateX(${indicatorStyle.left}px)`,
              width: `${indicatorStyle.width}px`,
              opacity: indicatorStyle.opacity,
            }}
          />

          <button
            ref={(el) => {
              buttonRefs.current['riemann'] = el;
            }}
            type="button"
            onClick={() => setActiveTab('riemann')}
            className={`relative z-10 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap select-none ${
              activeTab === 'riemann'
                ? 'text-white font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Sumas de Riemann (Definidas)
          </button>

          <button
            ref={(el) => {
              buttonRefs.current['indefinite'] = el;
            }}
            type="button"
            onClick={() => setActiveTab('indefinite')}
            className={`relative z-10 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap select-none ${
              activeTab === 'indefinite'
                ? 'text-white font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Integral Indefinida (Polinomios)
          </button>

          <button
            ref={(el) => {
              buttonRefs.current['help'] = el;
            }}
            type="button"
            onClick={() => setActiveTab('help')}
            className={`relative z-10 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-colors duration-200 cursor-pointer whitespace-nowrap select-none ${
              activeTab === 'help'
                ? 'text-white font-semibold'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Ayuda
          </button>
        </nav>
      </div>
    </header>
  );
};
