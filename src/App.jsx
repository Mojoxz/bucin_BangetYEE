import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import SolarSystem from './components/SolarSystem';
import Navigation from './components/Navigation';
import ScrollProgress from './components/ScrollProgress';
import MusicPlayer from './components/MusicPlayer';
import LoadingScreen from './components/LoadingScreen';
import CustomCursor from './components/CustomCursor';
import LightboxModal from './components/LightboxModal';
import HeroSection from './sections/HeroSection';
import UniverseSection from './sections/UniverseSection';
import MemoriesSection from './sections/MemoriesSection';
import FinalSection from './sections/FinalSection';

export default function App() {
  const scrollProgressRef = useRef(0);
  const [motionPaused, setMotionPaused] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [showLoader, setShowLoader] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [selectedMemory, setSelectedMemory] = useState(null);

  useEffect(() => {
    const updateScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', updateScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', updateScroll);
    };
  }, []);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => {
      if (e.matches) {
        setMotionPaused(true);
        setShowLoader(false);
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const handleSceneReady = useCallback(() => {
    window.setTimeout(() => setShowLoader(false), 680);
  }, []);

  const handleDismissLoader = useCallback(() => {
    setShowLoader(false);
  }, []);

  return (
    <MotionConfig reducedMotion={motionPaused ? 'always' : 'user'}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <LoadingScreen
        visible={showLoader}
        onDismiss={handleDismissLoader}
        motionPaused={motionPaused}
      />

      <SolarSystem
        scrollProgressRef={scrollProgressRef}
        motionPaused={motionPaused}
        onReady={handleSceneReady}
      />

      <Navigation />
      <ScrollProgress motionPaused={motionPaused} />
      <CustomCursor disabled={motionPaused} />

      <main id="main-content" tabIndex={-1} className="relative z-10 overflow-x-clip">
        <HeroSection motionPaused={motionPaused} />
        <UniverseSection
          onSelectMemory={setSelectedMemory}
          motionPaused={motionPaused}
        />
        <MemoriesSection
          onSelectMemory={setSelectedMemory}
          motionPaused={motionPaused}
        />
        <FinalSection motionPaused={motionPaused} />
      </main>

      <MusicPlayer
        motionPaused={motionPaused}
        onToggleMotion={() => setMotionPaused((prev) => !prev)}
      />

      <LightboxModal
        memory={selectedMemory}
        onClose={() => setSelectedMemory(null)}
        onNavigate={setSelectedMemory}
      />
    </MotionConfig>
  );
}
