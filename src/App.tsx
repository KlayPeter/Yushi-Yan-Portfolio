import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { BookshelfSection } from './components/BookshelfSection';
import { ContactSection } from './components/ContactSection';
import { CustomCursor } from './components/CustomCursor';
import { EyeLoader } from './components/EyeLoader';
import { Footer } from './components/Footer';
import { GameIntroOverlay } from './components/GameIntroOverlay';
import { GameProjectsSection } from './components/GameProjectsSection';
import { InstallationSection } from './components/InstallationSection';
import { IslandCompanion } from './components/IslandCompanion';
import { IslandHero } from './components/IslandHero';
import { PhilosophySection } from './components/PhilosophySection';
import { PlaygroundSection } from './components/PlaygroundSection';
import { RadialGallerySection } from './components/RadialGallerySection';
import { GAME_PROJECTS } from './data/gameProjects';
import { useScrollAnimations } from './hooks/useScrollAnimations';
import { useWheelStepping } from './hooks/useWheelStepping';
import type { InstallationProject, ShelfProject } from './types/portfolio';
import { caseHistory, initCaseHistory } from './utils/caseHistory';

// Code-split fullscreen overlays & modals so initial bundle stays lean
const AboutModal = lazy(() =>
  import('./components/AboutModal').then((m) => ({ default: m.AboutModal }))
);
const InstallationModal = lazy(() =>
  import('./components/InstallationModal').then((m) => ({ default: m.InstallationModal }))
);
const BookDetailOverlay = lazy(() =>
  import('./components/BookDetailOverlay').then((m) => ({ default: m.BookDetailOverlay }))
);
const GameDetailOverlay = lazy(() =>
  import('./components/GameDetailOverlay').then((m) => ({ default: m.GameDetailOverlay }))
);

export function App() {
  const islandIframeRef = useRef<HTMLIFrameElement>(null);

  // About Me card detail modal
  const [aboutCardId, setAboutCardId] = useState<number | null>(null);
  const aboutTriggerRef = useRef<HTMLElement | null>(null);

  // Internet Products book detail overlay
  const [activeBook, setActiveBook] = useState<ShelfProject | null>(null);
  const [bookSourceEl, setBookSourceEl] = useState<HTMLElement | null>(null);
  const [shelfFocusTrigger, setShelfFocusTrigger] = useState<{
    index: number;
    token: number;
  } | null>(null);

  // Game Projects console & detail overlay
  const [activeGameIndex, setActiveGameIndex] = useState(0);
  const [openGameDetailIdx, setOpenGameDetailIdx] = useState<number | null>(null);
  const [gameSourceEl, setGameSourceEl] = useState<HTMLElement | null>(null);

  // Installation detail modal
  const [activeInstallation, setActiveInstallation] =
    useState<InstallationProject | null>(null);

  useScrollAnimations();
  useWheelStepping();

  useEffect(() => {
    initCaseHistory();
  }, []);

  // --- About Modal handlers ---
  const closeAboutModal = useCallback(() => {
    setAboutCardId(null);
    caseHistory.leave('about');
    aboutTriggerRef.current?.focus({ preventScroll: true });
  }, []);

  const openAboutModal = useCallback(
    (cardId: number, triggerEl: HTMLElement | null) => {
      aboutTriggerRef.current = triggerEl;
      setAboutCardId(cardId);
      caseHistory.open(`about:${cardId}`, closeAboutModal, () =>
        openAboutModal(cardId, triggerEl)
      );
    },
    [closeAboutModal]
  );

  // --- Book Detail handlers ---
  const closeBookDetail = useCallback(() => {
    setActiveBook(null);
    caseHistory.leave('book');
  }, []);

  const openBookDetail = useCallback(
    (book: ShelfProject, sourceEl: HTMLElement | null) => {
      setBookSourceEl(sourceEl);
      setActiveBook(book);
      caseHistory.open(`book:${book.id}`, closeBookDetail, () => {
        setShelfFocusTrigger({ index: book.id, token: Date.now() });
        setBookSourceEl(document.getElementById('spreadBook'));
        setActiveBook(book);
      });
    },
    [closeBookDetail]
  );

  // --- Game Detail handlers ---
  const closeGameDetail = useCallback(() => {
    setOpenGameDetailIdx(null);
    caseHistory.leave('game');
  }, []);

  const openGameDetail = useCallback(
    (index: number, screenEl: HTMLElement | null) => {
      const proj = GAME_PROJECTS[index] ?? GAME_PROJECTS[0];
      setGameSourceEl(screenEl);
      setActiveGameIndex(index);
      setOpenGameDetailIdx(index);
      caseHistory.open(`game:${proj.num}`, closeGameDetail, () => {
        setActiveGameIndex(index);
        setGameSourceEl(document.getElementById('gpScreen'));
        setOpenGameDetailIdx(index);
      });
    },
    [closeGameDetail]
  );

  const switchGameDetail = useCallback(
    (nextIndex: number) => {
      const proj = GAME_PROJECTS[nextIndex] ?? GAME_PROJECTS[0];
      setActiveGameIndex(nextIndex);
      setOpenGameDetailIdx(nextIndex);
      caseHistory.open(`game:${proj.num}`, closeGameDetail, () => {
        setActiveGameIndex(nextIndex);
        setGameSourceEl(document.getElementById('gpScreen'));
        setOpenGameDetailIdx(nextIndex);
      });
    },
    [closeGameDetail]
  );

  // --- Installation Modal handlers ---
  const closeInstallationModal = useCallback(() => {
    setActiveInstallation(null);
    caseHistory.leave('installation');
  }, []);

  const openInstallationModal = useCallback(
    (project: InstallationProject) => {
      setActiveInstallation(project);
      caseHistory.open(`installation:${project.title}`, closeInstallationModal, () =>
        openInstallationModal(project)
      );
    },
    [closeInstallationModal]
  );

  return (
    <>
      <EyeLoader />

      {/* Noise Overlay */}
      <div className="noise-overlay" />

      {/* Custom Cursor */}
      <CustomCursor />

      {/* Card Container for Mouse Trail */}
      <div className="card-container" id="cardContainer" />

      {/* Main Content */}
      <main className="main-content">
        <IslandHero iframeRef={islandIframeRef} />

        <PhilosophySection />

        <AboutSection onOpenCardDetail={openAboutModal} />

        <PlaygroundSection />

        <section className="projects-section" data-section="projects">
          <div className="section-header">
            <span className="section-number">02</span>
            <h2 className="section-title">PROJECTS</h2>
          </div>

          <BookshelfSection
            onOpenBookDetail={openBookDetail}
            isDetailOpen={activeBook !== null}
            externalFocusTrigger={shelfFocusTrigger}
          />

          <GameProjectsSection
            activeIndex={activeGameIndex}
            onChangeActiveIndex={setActiveGameIndex}
            onOpenGameDetail={openGameDetail}
            isDetailOpen={openGameDetailIdx !== null}
          />

          <InstallationSection onSelectInstallation={openInstallationModal} />

          <RadialGallerySection />
        </section>

        <ContactSection />
      </main>

      <Footer />

      {/* Draggable YUSHI & cat companion + ISLAND INDEX shortcut */}
      <IslandCompanion iframeRef={islandIframeRef} />

      {/* Lazy-loaded Overlays & Modals */}
      <Suspense fallback={null}>
        {aboutCardId !== null && (
          <AboutModal activeCardId={aboutCardId} onClose={closeAboutModal} />
        )}

        {activeInstallation !== null && (
          <InstallationModal
            project={activeInstallation}
            onClose={closeInstallationModal}
          />
        )}

        {activeBook !== null && (
          <BookDetailOverlay
            book={activeBook}
            sourceEl={bookSourceEl}
            onCloseComplete={closeBookDetail}
          />
        )}

        {openGameDetailIdx !== null && (
          <GameDetailOverlay
            projectIndex={openGameDetailIdx}
            sourceEl={gameSourceEl}
            onSwitchProject={switchGameDetail}
            onCloseComplete={closeGameDetail}
          />
        )}
      </Suspense>

      <GameIntroOverlay />
    </>
  );
}

export default App;
