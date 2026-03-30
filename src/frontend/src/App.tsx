import { Toaster } from "@/components/ui/sonner";
import { Heart, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import DisplayNameModal from "./components/DisplayNameModal";
import FloatingParticles from "./components/FloatingParticles";
import Footer from "./components/Footer";
import LoginPage from "./components/LoginPage";
import NavBar from "./components/NavBar";
import PasskeyScreen, { isUnlocked } from "./components/PasskeyScreen";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import GalleryPage from "./pages/GalleryPage";
import HomePage from "./pages/HomePage";
import MissYouPage from "./pages/MissYouPage";
import MoodsPage from "./pages/MoodsPage";
import SettingsPage from "./pages/SettingsPage";

export type Page = "home" | "gallery" | "moods" | "missyou" | "settings";

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center hero-gradient">
      <div className="flex flex-col items-center gap-4">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{
            repeat: Number.POSITIVE_INFINITY,
            duration: 1.6,
            ease: "easeInOut",
          }}
        >
          <Heart className="w-12 h-12 text-primary" fill="currentColor" />
        </motion.div>
        <p className="font-script text-4xl text-foreground/80">Ineffable</p>
        <Loader2 className="w-5 h-5 text-foreground/40 animate-spin" />
      </div>
    </div>
  );
}

function AuthenticatedApp() {
  const [activePage, setActivePage] = useState<Page>("home");

  return (
    <div className="min-h-screen app-bg flex flex-col relative">
      <FloatingParticles opacity={0.28} />
      <NavBar activePage={activePage} setActivePage={setActivePage} />
      <DisplayNameModal />
      <main className="flex-1 relative z-10">
        <AnimatePresence mode="wait">
          {activePage === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <HomePage setActivePage={setActivePage} />
            </motion.div>
          )}
          {activePage === "gallery" && (
            <motion.div
              key="gallery"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <GalleryPage />
            </motion.div>
          )}
          {activePage === "moods" && (
            <motion.div
              key="moods"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <MoodsPage />
            </motion.div>
          )}
          {activePage === "missyou" && (
            <motion.div
              key="missyou"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <MissYouPage />
            </motion.div>
          )}
          {activePage === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
            >
              <SettingsPage />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
      <Toaster richColors position="top-right" />
    </div>
  );
}

function InnerApp() {
  const { identity, isInitializing } = useInternetIdentity();

  if (isInitializing) {
    return <LoadingScreen />;
  }

  if (!identity) {
    return (
      <>
        <LoginPage />
        <Toaster richColors position="top-right" />
      </>
    );
  }

  return <AuthenticatedApp />;
}

export default function App() {
  const [unlocked, setUnlocked] = useState(isUnlocked);

  if (!unlocked) {
    return <PasskeyScreen onUnlock={() => setUnlocked(true)} />;
  }

  return <InnerApp />;
}
