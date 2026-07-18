'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { IndicatorId, RawIndicatorResponses, RuntimeOutput } from '@/types';
interface AssessmentState { draft: Partial<RawIndicatorResponses>; result: RuntimeOutput | null; setResponse: (id: IndicatorId, value: 1|2|3|4|5) => void; setResult: (result: RuntimeOutput) => void; reset: () => void }
export const useAssessmentStore = create<AssessmentState>()(persist((set) => ({
  draft: {}, result: null,
  setResponse: (id, value) => set((state) => ({ draft: { ...state.draft, [id]: value } })),
  setResult: (result) => set({ result, draft: {} }),
  reset: () => set({ draft: {}, result: null }),
}), { name: 'dra-assessment-v1' }));
