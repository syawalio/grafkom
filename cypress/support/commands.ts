export {};

type LineAlgorithm = "dda" | "bresenham" | "gradient";

declare global {
  namespace Cypress {
    interface Chainable {
      stubRasterApis(): Chainable<void>;
    }
  }
}

interface LineBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

interface LinePixel {
  x: number;
  y: number;
  step: number;
}

interface LineResponse {
  pixels: LinePixel[];
  meta: {
    algorithm: LineAlgorithm;
    steps: number;
    time_ms: number;
    bounds: LineBounds;
    int_ops: number | null;
    float_ops: number | null;
  };
}

interface CirclePixel {
  x: number;
  y: number;
  step: number;
  octant: number;
}

interface CircleResponse {
  pixels: CirclePixel[];
  meta: {
    algorithm: "midpoint";
    steps: number;
    time_ms: number;
    symmetry: string;
    int_ops: number | null;
  };
}

interface EllipsePixel {
  x: number;
  y: number;
  step: number;
  region: number;
  quadrant: number;
}

interface EllipseResponse {
  pixels: EllipsePixel[];
  meta: {
    algorithm: "midpoint";
    steps: number;
    time_ms: number;
    symmetry: string;
    int_ops: number | null;
  };
}

const lineResponses: Record<LineAlgorithm, LineResponse> = {
  dda: {
    pixels: [
      { x: 10, y: 20, step: 0 },
      { x: 11, y: 21, step: 1 },
      { x: 12, y: 22, step: 2 },
    ],
    meta: {
      algorithm: "dda",
      steps: 3,
      time_ms: 0.345,
      bounds: { minX: 10, maxX: 12, minY: 20, maxY: 22 },
      int_ops: 9,
      float_ops: 6,
    },
  },
  bresenham: {
    pixels: [
      { x: 30, y: 40, step: 0 },
      { x: 31, y: 41, step: 1 },
      { x: 32, y: 41, step: 2 },
      { x: 33, y: 42, step: 3 },
    ],
    meta: {
      algorithm: "bresenham",
      steps: 4,
      time_ms: 0.278,
      bounds: { minX: 30, maxX: 33, minY: 40, maxY: 42 },
      int_ops: 12,
      float_ops: 0,
    },
  },
  gradient: {
    pixels: [
      { x: 50, y: 10, step: 0 },
      { x: 51, y: 11, step: 1 },
    ],
    meta: {
      algorithm: "gradient",
      steps: 2,
      time_ms: 0.402,
      bounds: { minX: 50, maxX: 51, minY: 10, maxY: 11 },
      int_ops: null,
      float_ops: 8,
    },
  },
};

const circleResponse: CircleResponse = {
  pixels: [
    { x: 64, y: 64, step: 0, octant: 0 },
    { x: 64, y: 65, step: 1, octant: 1 },
  ],
  meta: {
    algorithm: "midpoint",
    steps: 2,
    time_ms: 0.512,
    symmetry: "Octant",
    int_ops: 18,
  },
};

const ellipseResponse: EllipseResponse = {
  pixels: [
    { x: 70, y: 60, step: 0, region: 1, quadrant: 1 },
    { x: 71, y: 60, step: 1, region: 1, quadrant: 2 },
  ],
  meta: {
    algorithm: "midpoint",
    steps: 2,
    time_ms: 0.731,
    symmetry: "Quadrant",
    int_ops: 20,
  },
};

Cypress.Commands.add("stubRasterApis", () => {
  const base = (Cypress.env("apiUrl") as string | undefined) ?? "http://localhost:8000";
  const makeReply = <T>(payload: T): T => JSON.parse(JSON.stringify(payload)) as T;

  cy.intercept("POST", `${base}/api/line`, (req) => {
    const rawBody = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const algorithm = (rawBody?.algorithm ?? "dda") as LineAlgorithm;
    req.reply(makeReply(lineResponses[algorithm] ?? lineResponses.dda));
  }).as("lineRaster");

  cy.intercept("POST", `${base}/api/circle`, (req) => {
    req.reply(makeReply(circleResponse));
  }).as("circleRaster");

  cy.intercept("POST", `${base}/api/ellipse`, (req) => {
    req.reply(makeReply(ellipseResponse));
  }).as("ellipseRaster");
});
