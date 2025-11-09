import { create } from "zustand";
import { persist } from "zustand/middleware";

export const usePlaylist = create(persist(
    (set) => ({
        playlist: [],
        video: [],
        setPlaylist: (playlistName) => set((state) => ({
            playlist: [...state.playlist, playlistName]

        })),
        setvideo: (payload) => set((state) => ({
            ...state,
            video: [...state.video, payload]

        })),
        removevideo: (id) => set((state) => ({
            ...state,
            video: state.video.filter((item)=>item.id !==id)

        })),

    }),
    { name: 'playlist' }
))