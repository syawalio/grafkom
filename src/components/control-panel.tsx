import { useEffect, useMemo, useState, useCallback } from "react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { requestCircleRaster, requestEllipseRaster, requestLineRaster } from "@/lib/api";
import { useVisualizationStore, type VisualizationState } from "@/lib/store";
import { CircleRequestBody, EllipseRequestBody, LineAlgorithm, LineRequestBody } from "@/types/raster";

const selectMode = (state: VisualizationState) => state.mode;
const selectSetMode = (state: VisualizationState) => state.setMode;
const selectOverlay = (state: VisualizationState) => state.overlay;
const selectSetOverlay = (state: VisualizationState) => state.setOverlay;
const selectShowGrid = (state: VisualizationState) => state.showGrid;
const selectToggleGrid = (state: VisualizationState) => state.toggleGrid;
const selectGridSize = (state: VisualizationState) => state.gridSize;
const selectSetGridSize = (state: VisualizationState) => state.setGridSize;
const selectSelection = (state: VisualizationState) => state.selection;
const selectSetLineData = (state: VisualizationState) => state.setLineData;
const selectSetCircleData = (state: VisualizationState) => state.setCircleData;
const selectSetEllipseData = (state: VisualizationState) => state.setEllipseData;
const selectResetPlayback = (state: VisualizationState) => state.resetPlayback;

const lineColors: Record<LineAlgorithm, string> = {
  dda: "#2563eb",
  bresenham: "#dc2626",
  gradient: "#9333ea",
};

export function ControlPanel() {
  const [lineInput, setLineInput] = useState({ x1: 10, y1: 10, x2: 100, y2: 60 });
  const [circleInput, setCircleInput] = useState({ cx: 64, cy: 64, radius: 28 });
  const [ellipseInput, setEllipseInput] = useState({ cx: 64, cy: 64, radiusX: 48, radiusY: 28 });
  const [error, setError] = useState<string | undefined>();
  const [isLineLoading, setLineLoading] = useState(false);
  const [isCircleLoading, setCircleLoading] = useState(false);
  const [isEllipseLoading, setEllipseLoading] = useState(false);

  const mode = useVisualizationStore(selectMode);
  const setMode = useVisualizationStore(selectSetMode);
  const overlay = useVisualizationStore(selectOverlay);
  const setOverlay = useVisualizationStore(selectSetOverlay);
  const showGrid = useVisualizationStore(selectShowGrid);
  const toggleGrid = useVisualizationStore(selectToggleGrid);
  const gridSize = useVisualizationStore(selectGridSize);
  const setGridSize = useVisualizationStore(selectSetGridSize);
  const selection = useVisualizationStore(selectSelection);
  const setLineData = useVisualizationStore(selectSetLineData);
  const setCircleData = useVisualizationStore(selectSetCircleData);
  const setEllipseData = useVisualizationStore(selectSetEllipseData);
  const resetPlayback = useVisualizationStore(selectResetPlayback);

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

  const gridRange = useMemo(() => ({ min: 32, max: 256 }), []);

  const updateLineField = (field: keyof typeof lineInput, value: number) => {
    setLineInput((prev) => ({ ...prev, [field]: value }));
  };

  const updateCircleField = (field: keyof typeof circleInput, value: number) => {
    setCircleInput((prev) => ({ ...prev, [field]: value }));
  };

  const updateEllipseField = (field: keyof typeof ellipseInput, value: number) => {
    setEllipseInput((prev) => ({ ...prev, [field]: value }));
  };

  const validateLine = () => {
    const { x1, y1, x2, y2 } = lineInput;
    const coords = [x1, y1, x2, y2];
    if (coords.some((n) => Number.isNaN(n))) {
      setError("Semua nilai koordinat garis harus berupa angka.");
      return false;
    }
    if (coords.some((n) => n < 0 || n >= gridSize)) {
      setError(`Koordinat garis harus berada di dalam grid 0-${gridSize - 1}.`);
      return false;
    }
    return true;
  };

  const validateCircle = () => {
    const { cx, cy, radius } = circleInput;
    if ([cx, cy, radius].some((n) => Number.isNaN(n))) {
      setError("Koordinat pusat dan radius lingkaran harus berupa angka.");
      return false;
    }
    if (radius < 0) {
      setError("Radius harus bernilai >= 0.");
      return false;
    }
    if (cx < 0 || cx >= gridSize || cy < 0 || cy >= gridSize) {
      setError(`Pusat lingkaran harus berada di dalam grid 0-${gridSize - 1}.`);
      return false;
    }
    if (cx + radius >= gridSize || cy + radius >= gridSize) {
      setError("Lingkaran mungkin terpotong; pertimbangkan radius atau grid yang lebih kecil.");
    }
    return true;
  };

  const validateEllipse = () => {
    const { cx, cy, radiusX, radiusY } = ellipseInput;
    if ([cx, cy, radiusX, radiusY].some((n) => Number.isNaN(n))) {
      setError("Semua nilai ellipse harus berupa angka.");
      return false;
    }
    if (radiusX < 0 || radiusY < 0) {
      setError("Radius ellipse harus bernilai >= 0.");
      return false;
    }
    if (cx < 0 || cx >= gridSize || cy < 0 || cy >= gridSize) {
      setError(`Pusat ellipse harus berada di dalam grid 0-${gridSize - 1}.`);
      return false;
    }
    if (cx + radiusX >= gridSize || cx - radiusX < 0 || cy + radiusY >= gridSize || cy - radiusY < 0) {
      setError("Ellipse mungkin terpotong; sesuaikan radius atau ukuran grid.");
    }
    return true;
  };

  const handleGridSizeChange = useCallback(
    ([value]: number[]) => {
      const next = Math.round(value);
      if (next !== gridSize) {
        setGridSize(next);
      }
    },
    [gridSize, setGridSize],
  );

  const handleGenerateLine = async () => {
    if (!validateLine()) return;
    setError(undefined);
    setLineLoading(true);
    try {
      setMode("line");
      const payloadBase: Omit<LineRequestBody, "algorithm"> = {
        start: { x: lineInput.x1, y: lineInput.y1 },
        end: { x: lineInput.x2, y: lineInput.y2 },
        grid: { width: gridSize, height: gridSize },
      };
      const [ddaRes, bresRes, gradientRes] = await Promise.all([
        requestLineRaster({ algorithm: "dda", ...payloadBase }),
        requestLineRaster({ algorithm: "bresenham", ...payloadBase }),
        requestLineRaster({ algorithm: "gradient", ...payloadBase }),
      ]);
      setLineData("dda", ddaRes.pixels, ddaRes.meta);
      setLineData("bresenham", bresRes.pixels, bresRes.meta);
      setLineData("gradient", gradientRes.pixels, gradientRes.meta);
      resetPlayback();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat garis.");
    } finally {
      setLineLoading(false);
    }
  };

  const handleGenerateCircle = async () => {
    if (!validateCircle()) return;
    setError(undefined);
    setCircleLoading(true);
    try {
      setMode("circle");
      const payload: CircleRequestBody = {
        algorithm: "midpoint",
        center: { x: circleInput.cx, y: circleInput.cy },
        radius: circleInput.radius,
        grid: { width: gridSize, height: gridSize },
      };
      const res = await requestCircleRaster(payload);
      setCircleData(res.pixels, res.meta);
      resetPlayback();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat lingkaran.");
    } finally {
      setCircleLoading(false);
    }
  };

  const handleGenerateEllipse = async () => {
    if (!validateEllipse()) return;
    setError(undefined);
    setEllipseLoading(true);
    try {
      setMode("ellipse");
      const payload: EllipseRequestBody = {
        algorithm: "midpoint",
        center: { x: ellipseInput.cx, y: ellipseInput.cy },
        radius_x: ellipseInput.radiusX,
        radius_y: ellipseInput.radiusY,
        grid: { width: gridSize, height: gridSize },
      };
      const res = await requestEllipseRaster(payload);
      setEllipseData(res.pixels, res.meta);
      resetPlayback();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat ellipse.");
    } finally {
      setEllipseLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle>Kendali Animasi</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Tabs value={mode} onValueChange={(value) => setMode(value as "line" | "circle" | "ellipse")}>
            <TabsList className="w-full">
              <TabsTrigger value="line" className="flex-1">Line</TabsTrigger>
              <TabsTrigger value="circle" className="flex-1">Circle</TabsTrigger>
              <TabsTrigger value="ellipse" className="flex-1">Ellipse</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="space-y-2">
            <Label className="text-xs uppercase text-muted-foreground">Overlay Tampilan</Label>
            <div className="flex gap-2">
              <Button
                variant={overlay ? "default" : "outline"}
                onClick={() => setOverlay(true)}
                className="flex-1"
                disabled={overlay}
              >
                Overlay
              </Button>
              <Button
                variant={!overlay ? "default" : "outline"}
                onClick={() => setOverlay(false)}
                className="flex-1"
                disabled={!overlay}
              >
                Side-by-side
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-xs uppercase text-muted-foreground">Grid Size ({gridSize} px)</Label>
            <Slider min={gridRange.min} max={gridRange.max} step={16} value={[gridSize]} onValueChange={handleGridSizeChange} />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{gridRange.min}</span>
              <span>{gridRange.max}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label>Tampilkan Grid</Label>
            <Button variant="ghost" onClick={toggleGrid}>
              {showGrid ? "Sembunyikan" : "Tampilkan"}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            Pintasan: <kbd className="rounded border px-1">Space</kbd> Play/Pause, <kbd className="rounded border px-1">N</kbd>
            Step, <kbd className="rounded border px-1">R</kbd> Reset
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Input Garis</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="x1" value={lineInput.x1} onChange={(value) => updateLineField("x1", value)} />
            <NumberField label="y1" value={lineInput.y1} onChange={(value) => updateLineField("y1", value)} />
            <NumberField label="x2" value={lineInput.x2} onChange={(value) => updateLineField("x2", value)} />
            <NumberField label="y2" value={lineInput.y2} onChange={(value) => updateLineField("y2", value)} />
          </div>
          <Button onClick={handleGenerateLine} disabled={isLineLoading}>
            {isLineLoading ? "Menghitung..." : "Hitung Garis (Gradien, DDA, Bresenham)"}
          </Button>
          <Legend items={[
            { color: lineColors.dda, label: "DDA" },
            { color: lineColors.bresenham, label: "Bresenham" },
            { color: lineColors.gradient, label: "Gradien" },
          ]} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Input Lingkaran</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="cx" value={circleInput.cx} onChange={(value) => updateCircleField("cx", value)} />
            <NumberField label="cy" value={circleInput.cy} onChange={(value) => updateCircleField("cy", value)} />
            <NumberField label="radius" value={circleInput.radius} min={0} onChange={(value) => updateCircleField("radius", Math.max(0, value))} />
          </div>
          <Button onClick={handleGenerateCircle} disabled={isCircleLoading}>
            {isCircleLoading ? "Menghitung..." : "Hitung Lingkaran (Midpoint)"}
          </Button>
          <Legend items={[{ color: "#16a34a", label: "Midpoint Circle" }]} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Input Ellipse</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <NumberField label="cx" value={ellipseInput.cx} onChange={(value) => updateEllipseField("cx", value)} />
            <NumberField label="cy" value={ellipseInput.cy} onChange={(value) => updateEllipseField("cy", value)} />
            <NumberField label="radiusX" value={ellipseInput.radiusX} min={0} onChange={(value) => updateEllipseField("radiusX", Math.max(0, value))} />
            <NumberField label="radiusY" value={ellipseInput.radiusY} min={0} onChange={(value) => updateEllipseField("radiusY", Math.max(0, value))} />
          </div>
          <Button onClick={handleGenerateEllipse} disabled={isEllipseLoading}>
            {isEllipseLoading ? "Menghitung..." : "Hitung Ellipse (Midpoint)"}
          </Button>
          <Legend items={[{ color: "#d97706", label: "Midpoint Ellipse" }]} />
        </CardContent>
      </Card>

      {error ? <Alert>{error}</Alert> : null}
    </div>
  );
}

interface NumberFieldProps {
  label: string;
  value: number;
  min?: number;
  onChange: (value: number) => void;
}

function NumberField({ label, value, min, onChange }: NumberFieldProps) {
  return (
    <div className="space-y-1">
      <Label htmlFor={label}>{label}</Label>
      <Input
        id={label}
        type="number"
        value={Number.isFinite(value) ? value : ""}
        min={min}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  );
}

function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
          <span>{item.label}</span>
        </div>
      ))}
    </div>
  );
}
