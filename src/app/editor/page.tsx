"use client";

import { useEffect, useMemo, useState, useCallback } from "react";

import { AnimationControls } from "@/components/animation-controls";
import { PixelGridCanvas, type CanvasLayer } from "@/components/pixel-grid-canvas";
import { StatsPanel } from "@/components/stats-panel";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { requestCircleRaster, requestEllipseRaster, requestLineRaster } from "@/lib/api";
import { useVisualizationStore, type VisualizationState } from "@/lib/store";
import { LineAlgorithm } from "@/types/raster";

const selectGridSize = (state: VisualizationState) => state.gridSize;
const selectShowGrid = (state: VisualizationState) => state.showGrid;
const selectCurrentStep = (state: VisualizationState) => state.currentStep;
const selectSelection = (state: VisualizationState) => state.selection;
const selectSetSelection = (state: VisualizationState) => state.setSelection;
const selectSetLineData = (state: VisualizationState) => state.setLineData;
const selectSetCircleData = (state: VisualizationState) => state.setCircleData;
const selectSetEllipseData = (state: VisualizationState) => state.setEllipseData;
const selectSetMode = (state: VisualizationState) => state.setMode;
const selectLinePixels = (state: VisualizationState) => state.linePixels;
const selectCirclePixels = (state: VisualizationState) => state.circlePixels;
const selectEllipsePixels = (state: VisualizationState) => state.ellipsePixels;

const LINE_COLOR: Record<LineAlgorithm, string> = {
  dda: "#2563eb",
  bresenham: "#dc2626",
  gradient: "#9333ea",
};
const CIRCLE_COLOR = "#16a34a";
const ELLIPSE_COLOR = "#d97706";

export default function EditorPage() {
  const [editorMode, setEditorMode] = useState<"line" | "circle" | "ellipse">("line");
  const [lineAlgorithm, setLineAlgorithm] = useState<LineAlgorithm>("dda");
  const [lineInput, setLineInput] = useState({ x1: 10, y1: 10, x2: 80, y2: 40 });
  const [circleInput, setCircleInput] = useState({ cx: 64, cy: 64, radius: 25 });
  const [ellipseInput, setEllipseInput] = useState({ cx: 64, cy: 64, radiusX: 36, radiusY: 24 });
  const [lineStage, setLineStage] = useState<"start" | "end">("start");
  const [circleStage, setCircleStage] = useState<"center" | "radius">("center");
  const [circleTemp, setCircleTemp] = useState<{ x: number; y: number } | null>(null);
  const [ellipseStage, setEllipseStage] = useState<"center" | "radius">("center");
  const [ellipseTemp, setEllipseTemp] = useState<{ x: number; y: number } | null>(null);
  const [message, setMessage] = useState<string | undefined>();

  const gridSize = useVisualizationStore(selectGridSize);
  const showGrid = useVisualizationStore(selectShowGrid);
  const currentStep = useVisualizationStore(selectCurrentStep);
  const selection = useVisualizationStore(selectSelection);
  const setSelection = useVisualizationStore(selectSetSelection);
  const setLineData = useVisualizationStore(selectSetLineData);
  const setCircleData = useVisualizationStore(selectSetCircleData);
  const setEllipseData = useVisualizationStore(selectSetEllipseData);
  const setMode = useVisualizationStore(selectSetMode);
  const linePixels = useVisualizationStore(selectLinePixels);
  const circlePixels = useVisualizationStore(selectCirclePixels);
  const ellipsePixels = useVisualizationStore(selectEllipsePixels);

  useEffect(() => {
    if (selection.start) {
      setLineInput((prev) => ({ ...prev, x1: selection.start.x, y1: selection.start.y }));
    }
    if (selection.end) {
      setLineInput((prev) => ({ ...prev, x2: selection.end.x, y2: selection.end.y }));
    }
    if (selection.center) {
      setCircleInput((prev) => ({ ...prev, cx: selection.center.x, cy: selection.center.y }));
      setEllipseInput((prev) => ({ ...prev, cx: selection.center.x, cy: selection.center.y }));
    }
    if (typeof selection.radius === "number") {
      setCircleInput((prev) => ({ ...prev, radius: selection.radius ?? prev.radius }));
    }
    if (typeof selection.radiusX === "number") {
      setEllipseInput((prev) => ({ ...prev, radiusX: selection.radiusX ?? prev.radiusX }));
    }
    if (typeof selection.radiusY === "number") {
      setEllipseInput((prev) => ({ ...prev, radiusY: selection.radiusY ?? prev.radiusY }));
    }
  }, [selection]);

  const activeLinePixels = linePixels[lineAlgorithm];

  const lineLayers: CanvasLayer[] = useMemo(
    () => [{ id: lineAlgorithm, color: LINE_COLOR[lineAlgorithm], pixels: activeLinePixels }],
    [activeLinePixels, lineAlgorithm],
  );
  const circleLayer: CanvasLayer[] = useMemo(
    () => [{ id: "midpoint", color: CIRCLE_COLOR, pixels: circlePixels }],
    [circlePixels],
  );
  const ellipseLayer: CanvasLayer[] = useMemo(
    () => [{ id: "midpoint-ellipse", color: ELLIPSE_COLOR, pixels: ellipsePixels }],
    [ellipsePixels],
  );

  const drawLine = useCallback(async () => {
    if (![lineInput.x1, lineInput.y1, lineInput.x2, lineInput.y2].every(Number.isFinite)) {
      setMessage("Semua koordinat garis harus angka valid.");
      return;
    }
    setMode("line");
    setMessage(undefined);
    try {
      const response = await requestLineRaster({
        algorithm: lineAlgorithm,
        start: { x: lineInput.x1, y: lineInput.y1 },
        end: { x: lineInput.x2, y: lineInput.y2 },
        grid: { width: gridSize, height: gridSize },
      });
      setLineData(lineAlgorithm, response.pixels, response.meta);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Gagal menggambar garis.");
    }
  }, [gridSize, lineAlgorithm, lineInput, setLineData, setMode]);

  const drawCircle = useCallback(async () => {
    if (![circleInput.cx, circleInput.cy, circleInput.radius].every(Number.isFinite)) {
      setMessage("Koordinat pusat dan radius harus angka valid.");
      return;
    }
    if (circleInput.radius < 0) {
      setMessage("Radius harus >= 0.");
      return;
    }
    setMode("circle");
    setMessage(undefined);
    try {
      const response = await requestCircleRaster({
        algorithm: "midpoint",
        center: { x: circleInput.cx, y: circleInput.cy },
        radius: circleInput.radius,
        grid: { width: gridSize, height: gridSize },
      });
      setCircleData(response.pixels, response.meta);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Gagal menggambar lingkaran.");
    }
  }, [circleInput, gridSize, setCircleData, setMode]);

  const drawEllipse = useCallback(async () => {
    if (![ellipseInput.cx, ellipseInput.cy, ellipseInput.radiusX, ellipseInput.radiusY].every(Number.isFinite)) {
      setMessage("Koordinat pusat dan radius ellipse harus angka valid.");
      return;
    }
    if (ellipseInput.radiusX < 0 || ellipseInput.radiusY < 0) {
      setMessage("Radius ellipse harus >= 0.");
      return;
    }
    setMode("ellipse");
    setMessage(undefined);
    try {
      const response = await requestEllipseRaster({
        algorithm: "midpoint",
        center: { x: ellipseInput.cx, y: ellipseInput.cy },
        radius_x: ellipseInput.radiusX,
        radius_y: ellipseInput.radiusY,
        grid: { width: gridSize, height: gridSize },
      });
      setEllipseData(response.pixels, response.meta);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Gagal menggambar ellipse.");
    }
  }, [ellipseInput, gridSize, setEllipseData, setMode]);

  return (
    <div className="space-y-6">
      <Tabs
        value={editorMode}
        onValueChange={(value) => {
          const nextMode = value as "line" | "circle" | "ellipse";
          setEditorMode(nextMode);
          setMode(nextMode);
        }}
      >
        <TabsList>
          <TabsTrigger value="line">Line</TabsTrigger>
          <TabsTrigger value="circle">Circle</TabsTrigger>
          <TabsTrigger value="ellipse">Ellipse</TabsTrigger>
        </TabsList>
        <TabsContent value="line">
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Line Editor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {(["dda", "bresenham", "gradient"] as LineAlgorithm[]).map((algo) => (
                  <Button
                    key={algo}
                    variant={lineAlgorithm === algo ? "default" : "outline"}
                    onClick={() => setLineAlgorithm(algo)}
                  >
                    {algo.toUpperCase()}
                  </Button>
                ))}
              </div>
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                <NumberField label="x1" value={lineInput.x1} onChange={(value) => setLineInput((prev) => ({ ...prev, x1: value }))} />
                <NumberField label="y1" value={lineInput.y1} onChange={(value) => setLineInput((prev) => ({ ...prev, y1: value }))} />
                <NumberField label="x2" value={lineInput.x2} onChange={(value) => setLineInput((prev) => ({ ...prev, x2: value }))} />
                <NumberField label="y2" value={lineInput.y2} onChange={(value) => setLineInput((prev) => ({ ...prev, y2: value }))} />
              </div>
              <Button onClick={drawLine}>Gambar Garis</Button>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">Klik kanvas untuk memilih titik ({lineStage}).</p>
                <PixelGridCanvas
                  gridSize={gridSize}
                  currentStep={currentStep}
                  layers={lineLayers}
                  showGrid={showGrid}
                  onSelectPixel={(point) => {
                    if (lineStage === "start") {
                      setSelection({ start: point });
                      setLineInput((prev) => ({ ...prev, x1: point.x, y1: point.y }));
                      setLineStage("end");
                    } else {
                      setSelection({ end: point });
                      setLineInput((prev) => ({ ...prev, x2: point.x, y2: point.y }));
                      setLineStage("start");
                    }
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="circle">
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Circle Editor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                <NumberField label="cx" value={circleInput.cx} onChange={(value) => setCircleInput((prev) => ({ ...prev, cx: value }))} />
                <NumberField label="cy" value={circleInput.cy} onChange={(value) => setCircleInput((prev) => ({ ...prev, cy: value }))} />
                <NumberField label="radius" value={circleInput.radius} min={0} onChange={(value) => setCircleInput((prev) => ({ ...prev, radius: Math.max(0, value) }))} />
              </div>
              <Button onClick={drawCircle}>Gambar Lingkaran</Button>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Klik kanvas untuk memilih {circleStage === "center" ? "pusat" : "radius"}.
                </p>
                <PixelGridCanvas
                  gridSize={gridSize}
                  currentStep={currentStep}
                  layers={circleLayer}
                  showGrid={showGrid}
                  onSelectPixel={(point) => {
                    if (circleStage === "center") {
                      setSelection({ center: point });
                      setCircleInput((prev) => ({ ...prev, cx: point.x, cy: point.y }));
                      setCircleTemp(point);
                      setCircleStage("radius");
                    } else if (circleTemp) {
                      const dx = point.x - circleTemp.x;
                      const dy = point.y - circleTemp.y;
                      const radius = Math.round(Math.sqrt(dx * dx + dy * dy));
                      setSelection({ center: circleTemp, radius });
                      setCircleInput((prev) => ({ ...prev, radius }));
                      setCircleStage("center");
                      setCircleTemp(null);
                    }
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ellipse">
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Ellipse Editor</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-4">
                <NumberField label="cx" value={ellipseInput.cx} onChange={(value) => setEllipseInput((prev) => ({ ...prev, cx: value }))} />
                <NumberField label="cy" value={ellipseInput.cy} onChange={(value) => setEllipseInput((prev) => ({ ...prev, cy: value }))} />
                <NumberField label="radiusX" value={ellipseInput.radiusX} min={0} onChange={(value) => setEllipseInput((prev) => ({ ...prev, radiusX: Math.max(0, value) }))} />
                <NumberField label="radiusY" value={ellipseInput.radiusY} min={0} onChange={(value) => setEllipseInput((prev) => ({ ...prev, radiusY: Math.max(0, value) }))} />
              </div>
              <Button onClick={drawEllipse}>Gambar Ellipse</Button>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                  Klik kanvas untuk memilih {ellipseStage === "center" ? "pusat" : "radius"}.
                </p>
                <PixelGridCanvas
                  gridSize={gridSize}
                  currentStep={currentStep}
                  layers={ellipseLayer}
                  showGrid={showGrid}
                  onSelectPixel={(point) => {
                    if (ellipseStage === "center") {
                      setSelection({ center: point });
                      setEllipseInput((prev) => ({ ...prev, cx: point.x, cy: point.y }));
                      setEllipseTemp(point);
                      setEllipseStage("radius");
                    } else if (ellipseTemp) {
                      const radiusX = Math.abs(point.x - ellipseTemp.x);
                      const radiusY = Math.abs(point.y - ellipseTemp.y);
                      setSelection({ center: ellipseTemp, radiusX, radiusY });
                      setEllipseInput((prev) => ({ ...prev, radiusX, radiusY }));
                      setEllipseStage("center");
                      setEllipseTemp(null);
                    }
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <AnimationControls />

      {message ? <p className="text-sm text-destructive">{message}</p> : null}

      <StatsPanel />
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
}) {
  return (
    <div className="space-y-1">
      <Label htmlFor={`editor-${label}`}>{label}</Label>
      <Input
        id={`editor-${label}`}
        type="number"
        value={Number.isFinite(value) ? value : ""}
        min={min}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}
