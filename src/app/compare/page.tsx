"use client";

import { useMemo, useState } from "react";

import { AnimationControls } from "@/components/animation-controls";
import { ControlPanel } from "@/components/control-panel";
import { PixelGridCanvas, type CanvasLayer } from "@/components/pixel-grid-canvas";
import { StatsPanel } from "@/components/stats-panel";
import { useVisualizationStore, type VisualizationState } from "@/lib/store";

const LINE_COLORS = {
  dda: "#2563eb",
  bresenham: "#dc2626",
  gradient: "#9333ea",
};
const CIRCLE_COLOR = "#16a34a";
const ELLIPSE_COLOR = "#d97706";

const selectCurrentStep = (state: VisualizationState) => state.currentStep;
const selectOverlay = (state: VisualizationState) => state.overlay;
const selectGridSize = (state: VisualizationState) => state.gridSize;
const selectShowGrid = (state: VisualizationState) => state.showGrid;
const selectLinePixels = (state: VisualizationState) => state.linePixels;
const selectCirclePixels = (state: VisualizationState) => state.circlePixels;
const selectEllipsePixels = (state: VisualizationState) => state.ellipsePixels;
const selectSetSelection = (state: VisualizationState) => state.setSelection;
const selectMode = (state: VisualizationState) => state.mode;

export default function ComparePage() {
  const [lineStage, setLineStage] = useState<"start" | "end">("start");
  const [circleStage, setCircleStage] = useState<"center" | "radius">("center");
  const [circleTempCenter, setCircleTempCenter] = useState<{ x: number; y: number } | null>(null);
  const [ellipseStage, setEllipseStage] = useState<"center" | "radius">("center");
  const [ellipseTempCenter, setEllipseTempCenter] = useState<{ x: number; y: number } | null>(null);

  const currentStep = useVisualizationStore(selectCurrentStep);
  const overlay = useVisualizationStore(selectOverlay);
  const gridSize = useVisualizationStore(selectGridSize);
  const showGrid = useVisualizationStore(selectShowGrid);
  const linePixels = useVisualizationStore(selectLinePixels);
  const circlePixels = useVisualizationStore(selectCirclePixels);
  const ellipsePixels = useVisualizationStore(selectEllipsePixels);
  const setSelection = useVisualizationStore(selectSetSelection);
  const mode = useVisualizationStore(selectMode);

  const lineLayers: CanvasLayer[] = useMemo(
    () => [
      { id: "dda", color: LINE_COLORS.dda, pixels: linePixels.dda },
      { id: "bresenham", color: LINE_COLORS.bresenham, pixels: linePixels.bresenham },
      { id: "gradient", color: LINE_COLORS.gradient, pixels: linePixels.gradient },
    ],
    [linePixels.bresenham, linePixels.dda, linePixels.gradient],
  );

  const circleLayer: CanvasLayer[] = useMemo(
    () => [{ id: "midpoint-circle", color: CIRCLE_COLOR, pixels: circlePixels }],
    [circlePixels],
  );

  const ellipseLayer: CanvasLayer[] = useMemo(
    () => [{ id: "midpoint-ellipse", color: ELLIPSE_COLOR, pixels: ellipsePixels }],
    [ellipsePixels],
  );

  const maxLineStep = useMemo(
    () => Math.max(linePixels.dda.length, linePixels.bresenham.length, linePixels.gradient.length, 0),
    [linePixels.bresenham.length, linePixels.dda.length, linePixels.gradient.length],
  );

  const circleStep = mode === "circle" ? currentStep : Math.max(circlePixels.length - 1, 0);
  const ellipseStep = mode === "ellipse" ? currentStep : Math.max(ellipsePixels.length - 1, 0);
  const lineStep = mode === "line" ? currentStep : Math.max(maxLineStep - 1, 0);

  const handleLineSelection = (point: { x: number; y: number }) => {
    if (lineStage === "start") {
      setSelection({ start: point });
      setLineStage("end");
    } else {
      setSelection({ end: point });
      setLineStage("start");
    }
  };

  const handleCircleSelection = (point: { x: number; y: number }) => {
    if (circleStage === "center") {
      setSelection({ center: point });
      setCircleTempCenter(point);
      setCircleStage("radius");
    } else if (circleTempCenter) {
      const dx = point.x - circleTempCenter.x;
      const dy = point.y - circleTempCenter.y;
      const radius = Math.round(Math.sqrt(dx * dx + dy * dy));
      setSelection({ radius, center: circleTempCenter });
      setCircleStage("center");
      setCircleTempCenter(null);
    }
  };

  const handleEllipseSelection = (point: { x: number; y: number }) => {
    if (ellipseStage === "center") {
      setSelection({ center: point });
      setEllipseTempCenter(point);
      setEllipseStage("radius");
    } else if (ellipseTempCenter) {
      const radiusX = Math.abs(point.x - ellipseTempCenter.x);
      const radiusY = Math.abs(point.y - ellipseTempCenter.y);
      setSelection({ center: ellipseTempCenter, radiusX, radiusY });
      setEllipseStage("center");
      setEllipseTempCenter(null);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px,1fr]">
      <ControlPanel />

      <div className="flex flex-col gap-6">
        <AnimationControls />

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="space-y-3 rounded-md border border-border bg-card p-4 shadow-sm">
            <header className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Garis</h2>
              <span className="text-xs text-muted-foreground">
                Klik kanvas untuk memilih titik ({lineStage === "start" ? "start" : "end"})
              </span>
            </header>
            {overlay ? (
              <PixelGridCanvas
                gridSize={gridSize}
                currentStep={lineStep}
                layers={lineLayers}
                showGrid={showGrid}
                onSelectPixel={handleLineSelection}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {lineLayers.map((layer) => (
                  <PixelGridCanvas
                    key={layer.id}
                    gridSize={gridSize}
                    currentStep={lineStep}
                    layers={[layer]}
                    showGrid={showGrid}
                    onSelectPixel={handleLineSelection}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="space-y-3 rounded-md border border-border bg-card p-4 shadow-sm">
            <header className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Lingkaran</h2>
              <span className="text-xs text-muted-foreground">
                Klik kanvas untuk memilih {circleStage === "center" ? "pusat" : "radius"}
              </span>
            </header>
            <PixelGridCanvas
              gridSize={gridSize}
              currentStep={circleStep}
              layers={circleLayer}
              showGrid={showGrid}
              onSelectPixel={handleCircleSelection}
            />
          </section>

          <section className="space-y-3 rounded-md border border-border bg-card p-4 shadow-sm">
            <header className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Ellipse</h2>
              <span className="text-xs text-muted-foreground">
                Klik kanvas untuk memilih {ellipseStage === "center" ? "pusat" : "radius"}
              </span>
            </header>
            <PixelGridCanvas
              gridSize={gridSize}
              currentStep={ellipseStep}
              layers={ellipseLayer}
              showGrid={showGrid}
              onSelectPixel={handleEllipseSelection}
            />
          </section>
        </div>

        <StatsPanel />
      </div>
    </div>
  );
}
