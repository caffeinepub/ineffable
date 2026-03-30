import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { CalendarDays, User, X } from "lucide-react";
import type { Photo } from "../backend";
import { formatTimestamp } from "../hooks/useQueries";

interface PhotoModalProps {
  photo: Photo | null;
  onClose: () => void;
}

export default function PhotoModal({ photo, onClose }: PhotoModalProps) {
  if (!photo) return null;

  return (
    <Dialog
      open={!!photo}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className="max-w-2xl p-0 rounded-[20px] overflow-hidden"
        data-ocid="photo_modal.dialog"
      >
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-3 right-3 z-10 bg-card/80 backdrop-blur rounded-full"
            onClick={onClose}
            data-ocid="photo_modal.close_button"
          >
            <X className="w-4 h-4" />
          </Button>
          <img
            src={photo.blob.getDirectURL()}
            alt={photo.caption || "Photo"}
            className="w-full max-h-[70vh] object-contain bg-muted"
          />
        </div>
        <div
          className="p-5 polaroid-card"
          style={{ padding: "16px 20px 20px" }}
        >
          {photo.caption && (
            <p className="font-script text-xl text-foreground/80 mb-3">
              {photo.caption}
            </p>
          )}
          <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              {photo.uploaderName}
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="w-3.5 h-3.5" />
              {formatTimestamp(photo.uploadedAt)}
            </span>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
