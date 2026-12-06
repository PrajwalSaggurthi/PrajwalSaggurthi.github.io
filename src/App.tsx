import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { ThemeProvider, useTheme } from "./theme";
import { useReducedMotion } from "./hooks";
import { BIO } from "./content";
import { ModernHero, PipelineStory } from "./components/modern/ModernHero";
import { Statement } from "./components/modern/Statement";
import { RolesGallery } from "./components/modern/RolesGallery";
import { SmoothScroll } from "./components/modern/SmoothScroll";
import { CursorRing, ScrollProgress, ToastProvider } from "./components/Effects";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { Roles } from "./components/Roles";
import { Work } from "./components/Work";
import { Contact, Experience, Faq, Footer, Process, Services, Stack } from "./components/Sections";
import { Palette } from "./components/Palette";

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <ScrollProgress />
          <div className="aurora" aria-hidden="true">
            <span />
            <span />
          </div>
          <CursorRing />
          <Header onOpenPalette={() => setPaletteOpen(true)} />
          <SmoothScroll />
          <main id="main" tabIndex={-1}>
            <Story />
            <Work />
            <Services />
            <Process />
            <Experience />
            <Stack />
            <Faq />
            <Contact />
          </main>
          <Footer />
          <Palette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}

/** Modern gets scroll-driven scenes; the other themes (and reduced motion) keep the classic layout. */
function Story() {
  const { theme } = useTheme();
  const reduce = useReducedMotion();
  if (theme === "modern" && !reduce) {
    return (
      <>
        <ModernHero />
        <PipelineStory />
        <Statement text={BIO} />
        <RolesGallery />
      </>
    );
  }
  return (
    <>
      <Hero />
      <Roles />
    </>
  );
}
