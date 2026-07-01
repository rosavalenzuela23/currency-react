import { create } from "zustand";

export type MainState = {
  mainProvider: string;
  _loading: boolean;
  setLoading: (state: boolean) => void;
};

export const state = create<MainState>((set) => ({
  mainProvider: "",
  _loading: true,
  setLoading: (loading) =>
    set(() => ({
      _loading: loading,
    })),
}));
