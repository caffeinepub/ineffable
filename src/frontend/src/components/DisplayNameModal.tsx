import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Heart, Loader2 } from "lucide-react";
import { useState } from "react";
import { useGetMyDisplayName, useSetDisplayName } from "../hooks/useQueries";

export default function DisplayNameModal() {
  const { data: displayName, isLoading } = useGetMyDisplayName();
  const setDisplayName = useSetDisplayName();
  const [name, setName] = useState("");

  const needsName = !isLoading && displayName === "";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    await setDisplayName.mutateAsync(trimmed);
  };

  return (
    <Dialog open={needsName}>
      <DialogContent
        className="sm:max-w-sm rounded-[20px]"
        onInteractOutside={(e) => e.preventDefault()}
        onEscapeKeyDown={(e) => e.preventDefault()}
        data-ocid="display_name.dialog"
      >
        <DialogHeader className="items-center text-center">
          <div className="w-14 h-14 rounded-full hero-gradient flex items-center justify-center shadow-card mb-2 mx-auto">
            <Heart className="w-7 h-7 text-card" fill="currentColor" />
          </div>
          <DialogTitle className="font-heading text-xl">
            Welcome to Ineffable!
          </DialogTitle>
          <DialogDescription className="text-center">
            Set your name so your partner knows it's you 💕
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="displayName">Your Name</Label>
            <Input
              id="displayName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex 💕"
              autoFocus
              data-ocid="display_name.input"
            />
          </div>
          <Button
            type="submit"
            className="w-full rounded-pill"
            disabled={!name.trim() || setDisplayName.isPending}
            data-ocid="display_name.submit_button"
          >
            {setDisplayName.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving…
              </>
            ) : (
              "Let's go! 💕"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
