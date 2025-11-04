import { useEffect, useMemo, useRef, useState, type MouseEvent } from "react";

import { cn } from "@/lib/utils";
import { CirclePixel, EllipsePixel, LinePixel } from "@/types/raster";

const MAX_CANVAS_SIZE = 640;

export type CanvasLayer = {
  id: string;
  color: string;
  pixels: (LinePixel | CirclePixel | EllipsePixel)[];
};

interface PixelGridCanvasProps {
  gridSize: number;
  currentStep: number;
  layers: CanvasLayer[];
  showGrid?: boolean;
  className?: string;
  onSelectPixel?: (point: { x: number; y: number }) => void;
  onHoverPixel?: (point?: { x: number; y: number }) => void;
}

const backgroundFill = "#f8fafc";
const gridStroke = "rgba(148, 163, 184, 0.35)";
const axisStroke = "rgba(30, 64, 175, 0.6)";

export function PixelGridCanvas({
  gridSize,
  currentStep,
  layers,
  showGrid = true,
  className,
  onSelectPixel,
  onHoverPixel,
}: PixelGridCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scale = useMemo(() => Math.max(2, Math.floor(MAX_CANVAS_SIZE / gridSize)), [gridSize]);
  const canvasSize = gridSize * scale;
  const [hover, setHover] = useState<{ x: number; y: number }>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = canvasSize;
    canvas.height = canvasSize;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = backgroundFill;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (showGrid) {
      drawGrid(ctx, gridSize, scale);
    }
    drawAxes(ctx, gridSize, scale);

    layers.forEach((layer) => drawLayer(ctx, layer, currentStep, scale, gridSize));

    if (hover) {
      drawHover(ctx, hover, scale, gridSize);
    }
  }, [canvasSize, currentStep, gridSize, layers, scale, showGrid, hover]);

  const handlePointer = (event: MouseEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.floor(((event.clientX - rect.left) / rect.width) * gridSize);
    const y = Math.floor(((event.clientY - rect.top) / rect.height) * gridSize);
    if (x >= 0 && y >= 0 && x < gridSize && y < gridSize) {
      const point = { x, y };
      setHover(point);
      onHoverPixel?.(point);
    } else {
      setHover(undefined);
      onHoverPixel?.(undefined);
    }
  };

  return (
    <div className={cn("relative w-full", className)}>
      <canvas
        ref={canvasRef}
        className="h-full w-full max-h-[640px] rounded-md border border-border bg-muted"
        style={{ imageRendering: "pixelated" }}
        onMouseMove={handlePointer}
        onMouseLeave={() => {
          setHover(undefined);
          onHoverPixel?.(undefined);
        }}
        onClick={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const x = Math.floor(((event.clientX - rect.left) / rect.width) * gridSize);
          const y = Math.floor(((event.clientY - rect.top) / rect.height) * gridSize);
          if (x >= 0 && y >= 0 && x < gridSize && y < gridSize) {
            onSelectPixel?.({ x, y });
          }
        }}
      />
    </div>
  );
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  gridSize: number,
  scale: number
) {
  ctx.strokeStyle = gridStroke;
  ctx.lineWidth = 1;
  for (let i = 0; i <= gridSize; i += 1) {
    const offset = i * scale + 0.5;
    ctx.beginPath();
    ctx.moveTo(0, offset);
    ctx.lineTo(gridSize * scale, offset);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(offset, 0);
    ctx.lineTo(offset, gridSize * scale);
    ctx.stroke();
  }
}

function drawAxes(
  ctx: CanvasRenderingContext2D,
  gridSize: number,
  scale: number
) {
  ctx.strokeStyle = axisStroke;
  ctx.lineWidth = 1.5;

  ctx.beginPath();
  ctx.moveTo(scale * 0.5, 0);
  ctx.lineTo(scale * 0.5, gridSize * scale);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, scale * 0.5);
  ctx.lineTo(gridSize * scale, scale * 0.5);
  ctx.stroke();
}

function drawLayer(
  ctx: CanvasRenderingContext2D,
  layer: CanvasLayer,
  currentStep: number,
  scale: number,
  gridSize: number
) {
  const limit = Math.min(currentStep, layer.pixels.length - 1);
  if (limit < 0) return;

  ctx.fillStyle = layer.color;
  for (let i = 0; i <= limit; i += 1) {
    const px = layer.pixels[i];
    if (!withinBounds(px, gridSize)) continue;
    ctx.fillRect(px.x * scale, px.y * scale, scale, scale);
  }

  const head = layer.pixels[Math.min(currentStep, layer.pixels.length - 1)];
  if (head && withinBounds(head, gridSize)) {
    ctx.lineWidth = Math.max(1, Math.floor(scale / 3));
    ctx.strokeStyle = "#0f172a";
    ctx.strokeRect(head.x * scale, head.y * scale, scale, scale);
  }
}

function drawHover(
  ctx: CanvasRenderingContext2D,
  hover: { x: number; y: number },
  scale: number,
  gridSize: number
) {
  if (!withinBounds(hover, gridSize)) return;
  ctx.lineWidth = Math.max(1, Math.floor(scale / 4));
  ctx.strokeStyle = "rgba(59,130,246,0.8)";
  ctx.strokeRect(hover.x * scale, hover.y * scale, scale, scale);
}

function withinBounds(point: { x: number; y: number }, gridSize: number) {
  return point.x >= 0 && point.y >= 0 && point.x < gridSize && point.y < gridSize;
}
