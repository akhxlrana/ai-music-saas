import { create } from "zustand";

interface PlayerTrack {
  id: string;
  title: string | null;
  url: string | null;
  artwork?: string | null;
  prompt: string | null;
  createdByUserName: string | null;
}

interface PlayerState {
  track: PlayerTrack | null;
  isPlaying: boolean;
  setTrack: (track: PlayerTrack) => void;
  setIsPlaying: (playing: boolean) => void;
  toggleIsPlaying: () => void;
}

export const usePlayerStore = create<PlayerState>((set) => ({
  track: null,
  isPlaying: false,
  setTrack: (track) => set({ track }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  toggleIsPlaying: () => set((s) => ({ isPlaying: !s.isPlaying })),
}));
