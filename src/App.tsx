import { useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { ThemeProvider } from "./theme";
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
          <main id="main" tabIndex={-1}>
            <Hero />
            <Roles />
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
