import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ImageIcon, Loader2, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { useAddPhoto } from "../hooks/useQueries";

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
}

export default function UploadModal({ open, onClose }: UploadModalProps) {
  const addPhoto = useAddPhoto();
  const [file, setFile] = useState<File | null>(null);
  const [caption, setCaption] = useState("");
  const [preview, setPreview] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    const objectUrl = URL.createObjectURL(selected);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(objectUrl);
  };

  const handleClose = () => {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setCaption("");
    setPreview(null);
    setProgress(0);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setProgress(0);
    await addPhoto.mutateAsync({
      file,
      caption: caption.trim(),
      onProgress: (p) => setProgress(p),
    });
    handleClose();
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!o) handleClose();
      }}
    >
      <DialogContent
        className="sm:max-w-md rounded-[20px]"
        data-ocid="upload_modal.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-heading">Upload a Photo 📸</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Dropzone / Preview */}
          <div
            className="border-2 border-dashed border-border rounded-card overflow-hidden cursor-pointer hover:border-primary transition-colors"
            onClick={triggerFileInput}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") triggerFileInput();
            }}
            data-ocid="upload_modal.dropzone"
          >
            {preview ? (
              <div className="relative">
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full max-h-64 object-cover"
                />
                <button
                  type="button"
                  className="absolute top-2 right-2 bg-card/80 backdrop-blur rounded-full p-1"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (preview) URL.revokeObjectURL(preview);
                    setFile(null);
                    setPreview(null);
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <motion.div
                whileHover={{ scale: 1.01 }}
                className="flex flex-col items-center justify-center py-10 gap-2 text-muted-foreground"
              >
                <ImageIcon className="w-10 h-10 opacity-40" />
                <p className="text-sm font-medium">Click to select a photo</p>
                <p className="text-xs">JPG, PNG, GIF — any image works</p>
              </motion.div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
            data-ocid="upload_modal.upload_button"
          />

          {/* Caption */}
          <div className="space-y-1.5">
            <Label htmlFor="caption">Caption (optional)</Label>
            <Input
              id="caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write something sweet… 💕"
              data-ocid="upload_modal.textarea"
            />
          </div>

          {/* Progress */}
          {addPhoto.isPending && (
            <div className="space-y-1">
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground text-center">
                Uploading… {progress}%
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 rounded-pill"
              onClick={handleClose}
              disabled={addPhoto.isPending}
              data-ocid="upload_modal.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 rounded-pill"
              disabled={!file || addPhoto.isPending}
              data-ocid="upload_modal.submit_button"
            >
              {addPhoto.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Uploading…
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
