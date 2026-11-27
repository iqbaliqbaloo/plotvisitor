import { create } from "zustand"

import { ALL_CITIES, ALL_MONTHS, newsYearOptions } from "@/lib/data/news"

interface NewsFilterState {
  city: string
  month: string
  year: string
  setCity: (city: string) => void
  setMonth: (month: string) => void
  setYear: (year: string) => void
  reset: () => void
}

const defaultYear = newsYearOptions[0]

export const useNewsFilterStore = create<NewsFilterState>((set) => ({
  city: ALL_CITIES,
  month: ALL_MONTHS,
  year: defaultYear,
  setCity: (city) => set({ city }),
  setMonth: (month) => set({ month }),
  setYear: (year) => set({ year }),
  reset: () => set({ city: ALL_CITIES, month: ALL_MONTHS, year: defaultYear }),
}))
