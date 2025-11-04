export type LineAlgorithm = "dda" | "bresenham" | "gradient";
export type CircleAlgorithm = "midpoint";
export type EllipseAlgorithm = "midpoint";

export interface Point {
  x: number;
  y: number;
}

export interface GridSpec {
  width: number;
  height: number;
}

export interface LineRequestBody {
  algorithm: LineAlgorithm;
  start: Point;
  end: Point;
  grid?: GridSpec;
}

export interface CircleRequestBody {
  algorithm: CircleAlgorithm;
  center: Point;
  radius: number;
  grid?: GridSpec;
}

export interface LinePixel {
  x: number;
  y: number;
  step: number;
}

export interface CirclePixel extends LinePixel {
  octant: number;
}

export interface EllipsePixel extends LinePixel {
  region: number;
  quadrant: number;
}

export interface LineMetadata {
  algorithm: LineAlgorithm;
  steps: number;
  time_ms: number;
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
  int_ops?: number | null;
  float_ops?: number | null;
}

export interface CircleMetadata {
  algorithm: CircleAlgorithm;
  steps: number;
  time_ms: number;
  symmetry: string;
  int_ops?: number | null;
}

export interface LineResponseBody {
  pixels: LinePixel[];
  meta: LineMetadata;
}

export interface CircleResponseBody {
  pixels: CirclePixel[];
  meta: CircleMetadata;
}

export interface EllipseRequestBody {
  algorithm: EllipseAlgorithm;
  center: Point;
  radius_x: number;
  radius_y: number;
  grid?: GridSpec;
}

export interface EllipseMetadata {
  algorithm: EllipseAlgorithm;
  steps: number;
  time_ms: number;
  symmetry: string;
  int_ops?: number | null;
}

export interface EllipseResponseBody {
  pixels: EllipsePixel[];
  meta: EllipseMetadata;
}

export interface AlgorithmStats {
  steps: number;
  pixelCount: number;
  timeMs: number;
  intOps?: number | null;
  floatOps?: number | null;
}
