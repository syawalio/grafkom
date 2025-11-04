import {
  CircleRequestBody,
  CircleResponseBody,
  EllipseRequestBody,
  EllipseResponseBody,
  LineRequestBody,
  LineResponseBody,
} from "@/types/raster";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function requestLineRaster(body: LineRequestBody): Promise<LineResponseBody> {
  const response = await fetch(`${API_BASE}/api/line`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return handleResponse<LineResponseBody>(response);
}

export async function requestCircleRaster(
  body: CircleRequestBody
): Promise<CircleResponseBody> {
  const response = await fetch(`${API_BASE}/api/circle`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return handleResponse<CircleResponseBody>(response);
}

export async function requestEllipseRaster(
  body: EllipseRequestBody
): Promise<EllipseResponseBody> {
  const response = await fetch(`${API_BASE}/api/ellipse`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  return handleResponse<EllipseResponseBody>(response);
}
