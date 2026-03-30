import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageIcon, Upload } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Photo } from "../backend";
import PhotoModal from "../components/PhotoModal";
import PolaroidCard from "../components/PolaroidCard";
import UploadModal from "../components/UploadModal";
import { useGetPhotos } from "../hooks/useQueries";

const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f", "g", "h"];

export default function GalleryPage() {
  const { data: photos = [], isLoading } = useGetPhotos();
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const sorted = [...photos].sort((a, b) =>
    a.uploadedAt > b.uploadedAt ? -1 : 1,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 py-8" data-ocid="gallery.page">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-8"
      >
        <div>
          <h1 className="font-heading font-extrabold text-3xl text-foreground">
            Our Gallery
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            {photos.length} {photos.length === 1 ? "memory" : "memories"}{" "}
            together 💕
          </p>
        </div>
        <Button
          className="rounded-pill gap-2 shadow-card"
          onClick={() => setUploadOpen(true)}
          data-ocid="gallery.upload.button"
        >
          <Upload className="w-4 h-4" />
          Upload New
        </Button>
      </motion.div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {SKELETON_KEYS.map((k) => (
            <Skeleton key={k} className="aspect-[3/4] rounded-card" />
          ))}
        </div>
      ) : sorted.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-24 text-center rounded-card border-2 border-dashed border-border"
          data-ocid="gallery.empty_state"
        >
          <ImageIcon className="w-16 h-16 text-muted-foreground/25 mb-4" />
          <p className="font-heading font-bold text-xl text-foreground mb-2">
            Start Your Album
          </p>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs">
            Upload your first photo and fill this space with your beautiful
            memories 💕
          </p>
          <Button
            className="rounded-pill gap-2"
            onClick={() => setUploadOpen(true)}
            data-ocid="gallery.upload_first.button"
          >
            <Upload className="w-4 h-4" />
            Upload First Photo
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {sorted.map((photo, i) => (
            <PolaroidCard
              key={photo.id}
              photo={photo}
              index={i}
              onClick={setSelectedPhoto}
            />
          ))}
        </div>
      )}

      <PhotoModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
      />
      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  );
}
