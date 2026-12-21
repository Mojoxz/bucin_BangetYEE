import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import Lenis from 'lenis';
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
  const lenisRef = useRef(null);
  const maxScrollRef = useRef(1);

  const [motionPaused, setMotionPaused] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [showLoader, setShowLoader] = useState(() => {
    if (typeof window === 'undefined') return false;
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Inertial smooth scrolling via Lenis when motion is active; zero-reflow fallback when paused.
  useEffect(() => {
    const syncMaxScroll = () => {
      maxScrollRef.current = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      scrollProgressRef.current = Math.min(
        1,
        Math.max(0, window.scrollY / maxScrollRef.current)
      );
    };

    syncMaxScroll();

    if (motionPaused) {
      lenisRef.current = null;

      const onScroll = () => {
        scrollProgressRef.current = Math.min(
          1,
          Math.max(0, window.scrollY / maxScrollRef.current)
        );
      };

      const resizeObserver =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(syncMaxScroll)
          : null;
      resizeObserver?.observe(document.documentElement);

      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', syncMaxScroll, { passive: true });

      return () => {
        resizeObserver?.disconnect();
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', syncMaxScroll);
      };
    }

    const lenis = new Lenis({
      lerp: 0.085,
      wheelMultiplier: 0.9,
      smoothWheel: true,
      syncTouch: false,
      autoRaf: true,
      autoResize: true,
      anchors: {
        duration: 1.25,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      },
    });

    lenisRef.current = lenis;

    const unsubscribe = lenis.on('scroll', (instance) => {
      if (Number.isFinite(instance.progress)) {
        scrollProgressRef.current = Math.min(1, Math.max(0, instance.progress));
      }
    });

    return () => {
      unsubscribe?.();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [motionPaused]);

  // Pause background smooth scroll while Lightbox or mobile navigation drawer is open.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    if (selectedMemory || mobileMenuOpen) {
      lenis.stop();
    } else {
      lenis.start();
    }
  }, [selectedMemory, mobileMenuOpen, motionPaused]);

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

  const handleScrollToTop = useCallback(() => {
    if (lenisRef.current && !motionPaused) {
      lenisRef.current.scrollTo(0, {
        duration: 1.45,
        easing: (t) => 1 - Math.pow(1 - t, 3),
      });
      return;
    }

    window.scrollTo({
      top: 0,
      behavior: motionPaused ? 'auto' : 'smooth',
    });
  }, [motionPaused]);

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

      <Navigation onMenuOpenChange={setMobileMenuOpen} />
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
        <FinalSection
          motionPaused={motionPaused}
          onScrollToTop={handleScrollToTop}
        />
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
