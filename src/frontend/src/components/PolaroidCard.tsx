import { ImageIcon } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { Photo } from "../backend";
import { formatTimestamp } from "../hooks/useQueries";

interface PolaroidCardProps {
  photo: Photo;
  index?: number;
  onClick?: (photo: Photo) => void;
}

export default function PolaroidCard({
  photo,
  index = 0,
  onClick,
}: PolaroidCardProps) {
  const [imgError, setImgError] = useState(false);
  const [hovered, setHovered] = useState(false);
  const url = photo.blob.getDirectURL();

  // Slight random tilt per card (deterministic from index)
  const tilt = ((index % 5) - 2) * 1.2;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: tilt - 4, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, rotate: tilt, scale: 1 }}
      transition={{
        duration: 0.45,
        delay: index * 0.06,
        ease: [0.34, 1.56, 0.64, 1],
      }}
      whileHover={{
        y: -8,
        rotate: 0,
        scale: 1.04,
        zIndex: 10,
        transition: { duration: 0.2 },
      }}
      whileTap={{ scale: 0.97 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="polaroid-card cursor-pointer relative"
      onClick={() => onClick?.(photo)}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === "Enter" || e.key === " ")) onClick(photo);
      }}
      style={{ zIndex: hovered ? 10 : 1 }}
    >
      {/* Image */}
      <div
        className="relative overflow-hidden rounded-sm bg-muted"
        style={{ aspectRatio: "4/3" }}
      >
        {imgError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-muted-foreground gap-2">
            <ImageIcon className="w-8 h-8 opacity-40" />
            <span className="text-xs opacity-60">Photo unavailable</span>
          </div>
        ) : (
          <img
            src={url}
            alt={photo.caption || "Photo"}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        )}

        {/* Hover shimmer overlay */}
        <motion.div
          className="absolute inset-0 bg-white/10 pointer-events-none"
          animate={{ opacity: hovered ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        />
      </div>

      {/* Caption area */}
      <div className="pt-2 pb-1 px-1">
        {photo.caption && (
          <p className="font-script text-base text-foreground/80 leading-tight truncate">
            {photo.caption}
          </p>
        )}
        <div className="flex items-center justify-between mt-1">
          <span className="text-xs text-muted-foreground">
            {formatTimestamp(photo.uploadedAt)}
          </span>
          <span className="text-xs text-muted-foreground">
            {photo.uploaderName}
          </span>
        </div>
      </div>
    </motion.div>
  );
}
