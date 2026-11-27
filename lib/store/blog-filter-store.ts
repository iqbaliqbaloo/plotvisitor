import { create } from "zustand"

import { ALL_CATEGORIES } from "@/lib/data/blogs"

interface BlogFilterState {
  category: string
  setCategory: (category: string) => void
  reset: () => void
}

export const useBlogFilterStore = create<BlogFilterState>((set) => ({
  category: ALL_CATEGORIES,
  setCategory: (category) => set({ category }),
  reset: () => set({ category: ALL_CATEGORIES }),
}))



