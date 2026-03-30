import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  ExternalBlob,
  type MissYouEvent,
  type Mood,
  type Photo,
} from "../backend";
import { useActor } from "./useActor";

// ── Queries ───────────────────────────────────────────

export function useGetPhotos() {
  const { actor, isFetching } = useActor();
  return useQuery<Photo[]>({
    queryKey: ["photos"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPhotos();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllMoods() {
  const { actor, isFetching } = useActor();
  return useQuery<Mood[]>({
    queryKey: ["moods"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMoods();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetCountdownDate() {
  const { actor, isFetching } = useActor();
  return useQuery<string | null>({
    queryKey: ["countdownDate"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCountdownDate();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMissYouEvents() {
  const { actor, isFetching } = useActor();
  return useQuery<MissYouEvent[]>({
    queryKey: ["missYouEvents"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMissYouEvents();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMyDisplayName() {
  const { actor, isFetching } = useActor();
  return useQuery<string>({
    queryKey: ["myDisplayName"],
    queryFn: async () => {
      if (!actor) return "";
      return actor.getMyDisplayName();
    },
    enabled: !!actor && !isFetching,
  });
}

// ── Mutations ─────────────────────────────────────────

export function useSetDisplayName() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.setDisplayName(name);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myDisplayName"] });
      toast.success("Name saved! 💕");
    },
    onError: () => {
      toast.error("Failed to save name");
    },
  });
}

export function useSetMood() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      emoji,
      moodLabel,
    }: { emoji: string; moodLabel: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.setMood(emoji, moodLabel);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["moods"] });
      toast.success("Mood updated! 💕");
    },
    onError: () => {
      toast.error("Failed to update mood");
    },
  });
}

export function useLogMissYou() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      return actor.logMissYou();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["missYouEvents"] });
      toast.success("Love sent! ❤️");
    },
    onError: () => {
      toast.error("Failed to send love");
    },
  });
}

export function useSetCountdownDate() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (date: string) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.setCountdownDate(date);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["countdownDate"] });
      toast.success("Countdown date saved! 🗓️");
    },
    onError: () => {
      toast.error("Failed to save date");
    },
  });
}

export function useAddPhoto() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      file,
      caption,
      onProgress,
    }: {
      file: File;
      caption: string;
      onProgress?: (p: number) => void;
    }) => {
      if (!actor) throw new Error("Actor not ready");
      const arrayBuffer = await file.arrayBuffer();
      let blob = ExternalBlob.fromBytes(
        new Uint8Array(arrayBuffer) as Uint8Array<ArrayBuffer>,
      );
      if (onProgress) {
        blob = blob.withUploadProgress(onProgress);
      }
      return actor.addPhoto(blob, caption);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["photos"] });
      toast.success("Photo uploaded! 📸");
    },
    onError: () => {
      toast.error("Failed to upload photo");
    },
  });
}

// ── Helpers ───────────────────────────────────────────

export function formatTimestamp(ts: bigint): string {
  const ms = ts / 1_000_000n;
  return new Date(Number(ms)).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTimestampFull(ts: bigint): string {
  const ms = ts / 1_000_000n;
  return new Date(Number(ms)).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
