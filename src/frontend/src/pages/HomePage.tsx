import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, ImageIcon } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Page } from "../App";
import type { Photo } from "../backend";
import CountdownWidget from "../components/CountdownWidget";
import MissYouWidget from "../components/MissYouWidget";
import MoodWidget from "../components/MoodWidget";
import PhotoModal from "../components/PhotoModal";
import PolaroidCard from "../components/PolaroidCard";
import { useGetPhotos } from "../hooks/useQueries";

interface HomePageProps {
  setActivePage: (page: Page) => void;
}

export default function HomePage({ setActivePage }: HomePageProps) {
  const { data: photos = [], isLoading } = useGetPhotos();
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);

  const sorted = [...photos].sort((a, b) =>
    a.uploadedAt > b.uploadedAt ? -1 : 1,
  );
  const featured = sorted[0] ?? null;
  const recent = sorted.slice(0, 6);

  return (
    <div data-ocid="home.page">
      {/* ── Hero ───────────────────────────────────────── */}
      <section className="hero-gradient" data-ocid="home.section">
        <div className="max-w-7xl mx-auto px-4 py-12 lg:py-20">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            {/* Featured photo */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55 }}
              className="flex justify-center"
            >
              {isLoading ? (
                <Skeleton className="w-72 h-72 rounded-card" />
              ) : featured ? (
                <button
                  type="button"
                  className="polaroid-card max-w-xs w-full cursor-pointer hover:shadow-card-hover transition-shadow text-left"
                  onClick={() => setSelectedPhoto(featured)}
                >
                  <img
                    src={featured.blob.getDirectURL()}
                    alt={featured.caption || "Featured memory"}
                    className="w-full aspect-square object-cover rounded-sm"
                  />
                  <div className="pt-2 pb-1">
                    <p className="font-script text-lg text-foreground/80">
                      {featured.caption || "Our latest memory"}
                    </p>
                  </div>
                </button>
              ) : (
                <div className="polaroid-card max-w-xs w-full">
                  <div className="aspect-square rounded-sm bg-secondary/50 flex flex-col items-center justify-center gap-3">
                    <ImageIcon className="w-12 h-12 text-primary/40" />
                    <p className="text-sm text-muted-foreground text-center px-4">
                      Your first photo will appear here 💕
                    </p>
                  </div>
                  <div className="pt-2 pb-1">
                    <p className="font-script text-lg text-foreground/60">
                      Start your album
                    </p>
                  </div>
                </div>
              )}
            </motion.div>

            {/* Hero text */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="flex flex-col gap-5"
            >
              <div>
                <p className="text-primary font-semibold text-sm mb-2 tracking-wide uppercase">
                  Private Album
                </p>
                <h1 className="font-heading font-extrabold text-4xl lg:text-5xl text-foreground leading-tight">
                  Your Private Space for Shared Memories.
                </h1>
              </div>
              <p className="text-muted-foreground text-base leading-relaxed">
                Keep your most cherished moments together — photos, moods,
                countdowns, and a little love — all in one private, beautiful
                space. Just the two of you. 💕
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  size="lg"
                  className="rounded-pill shadow-card font-semibold gap-2"
                  onClick={() => setActivePage("gallery")}
                  data-ocid="home.gallery.primary_button"
                >
                  Explore Our Moments
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-pill font-semibold"
                  onClick={() => setActivePage("gallery")}
                  data-ocid="home.upload.secondary_button"
                >
                  + Upload Photo
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Main content ──────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: recent photos */}
          <div className="lg:col-span-2">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-heading font-bold text-xl text-foreground">
                Our Recent Moments
              </h2>
              <Button
                variant="outline"
                size="sm"
                className="rounded-pill text-xs"
                onClick={() => setActivePage("gallery")}
                data-ocid="home.view_all.button"
              >
                View All
              </Button>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {["a", "b", "c", "d", "e", "f"].map((k) => (
                  <Skeleton key={k} className="aspect-[3/4] rounded-card" />
                ))}
              </div>
            ) : recent.length === 0 ? (
              <div
                className="flex flex-col items-center justify-center py-16 text-center rounded-card border-2 border-dashed border-border"
                data-ocid="home.gallery.empty_state"
              >
                <ImageIcon className="w-12 h-12 text-muted-foreground/30 mb-3" />
                <p className="font-heading font-semibold text-foreground mb-1">
                  No memories yet
                </p>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload your first photo to get started 💕
                </p>
                <Button
                  size="sm"
                  className="rounded-pill"
                  onClick={() => setActivePage("gallery")}
                  data-ocid="home.upload_first.button"
                >
                  Upload First Photo
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {recent.map((photo, i) => (
                  <PolaroidCard
                    key={photo.id}
                    photo={photo}
                    index={i}
                    onClick={setSelectedPhoto}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right: widgets */}
          <div className="space-y-4">
            <CountdownWidget />
            <MoodWidget />
            <MissYouWidget />
          </div>
        </div>
      </section>

      <PhotoModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
      />
    </div>
  );
}
