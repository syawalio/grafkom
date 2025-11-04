import { create } from "zustand";

import {
  CircleMetadata,
  CirclePixel,
  EllipseMetadata,
  EllipsePixel,
  LineAlgorithm,
  LineMetadata,
  LinePixel,
} from "@/types/raster";

export interface SelectionState {
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  center?: { x: number; y: number };
  radius?: number;
  radiusX?: number;
  radiusY?: number;
}

export interface VisualizationState {
  mode: "line" | "circle" | "ellipse";
  overlay: boolean;
  showGrid: boolean;
  gridSize: number;
  speed: number;
  isPlaying: boolean;
  currentStep: number;
  selection: SelectionState;
  linePixels: Record<LineAlgorithm, LinePixel[]>;
  circlePixels: CirclePixel[];
  ellipsePixels: EllipsePixel[];
  lineMeta: Record<LineAlgorithm, LineMetadata | null>;
  circleMeta: CircleMetadata | null;
  ellipseMeta: EllipseMetadata | null;
  setMode: (mode: "line" | "circle" | "ellipse") => void;
  setOverlay: (value: boolean) => void;
  toggleGrid: () => void;
  setGridSize: (size: number) => void;
  setSpeed: (value: number) => void;
  setSelection: (value: Partial<SelectionState> | SelectionState) => void;
  setLineData: (algo: LineAlgorithm, pixels: LinePixel[], meta: LineMetadata) => void;
  setCircleData: (pixels: CirclePixel[], meta: CircleMetadata) => void;
  setEllipseData: (pixels: EllipsePixel[], meta: EllipseMetadata) => void;
  resetPlayback: () => void;
  play: () => void;
  tick: () => void;
  setStep: (step: number) => void;
  stop: () => void;
  maxStep: () => number;
}

export const useVisualizationStore = create<VisualizationState>((set, get) => ({
  mode: "line",
  overlay: true,
  showGrid: true,
  gridSize: 128,
  speed: 1,
  isPlaying: false,
  currentStep: 0,
  selection: {},
  linePixels: {
    dda: [],
    bresenham: [],
    gradient: [],
  },
  circlePixels: [],
  ellipsePixels: [],
  lineMeta: {
    dda: null,
    bresenham: null,
    gradient: null,
  },
  circleMeta: null,
  ellipseMeta: null,
  setMode: (mode) => set({ mode, currentStep: 0, isPlaying: false }),
  setOverlay: (value) => set({ overlay: value }),
  toggleGrid: () => set((state) => ({ showGrid: !state.showGrid })),
  setGridSize: (size) => set({ gridSize: size }),
  setSpeed: (value) => set({ speed: value }),
  setSelection: (value) =>
    set((state) => ({ selection: { ...state.selection, ...value } })),
  setLineData: (algo, pixels, meta) =>
    set((state) => ({
      linePixels: { ...state.linePixels, [algo]: pixels },
      lineMeta: { ...state.lineMeta, [algo]: meta },
      currentStep: 0,
      isPlaying: false,
    })),
  setCircleData: (pixels, meta) => set({ circlePixels: pixels, circleMeta: meta, currentStep: 0, isPlaying: false }),
  setEllipseData: (pixels, meta) => set({ ellipsePixels: pixels, ellipseMeta: meta, currentStep: 0, isPlaying: false }),
  resetPlayback: () => set({ currentStep: 0, isPlaying: false }),
  play: () => {
    const max = get().maxStep();
    if (max > 0) {
      set({ isPlaying: true });
    }
  },
  stop: () => set({ isPlaying: false }),
  tick: () => {
    const { currentStep } = get();
    const max = get().maxStep();
    if (max === 0) return;
    if (currentStep + 1 >= max) {
      set({ currentStep: max - 1, isPlaying: false });
    } else {
      set({ currentStep: currentStep + 1 });
    }
  },
  setStep: (step) => {
    const max = get().maxStep();
    set({ currentStep: Math.max(0, Math.min(step, Math.max(0, max - 1))) });
  },
  maxStep: () => {
    const state = get();
    if (state.mode === "line") {
      const lengths = Object.values(state.linePixels).map((arr) => arr.length);
      return lengths.length ? Math.max(...lengths) : 0;
    }
    if (state.mode === "circle") {
      return state.circlePixels.length;
    }
    return state.ellipsePixels.length;
  },
}));
