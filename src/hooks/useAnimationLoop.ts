import { useEffect, useRef } from "react";

import { useVisualizationStore, type VisualizationState } from "@/lib/store";

const selectIsPlaying = (state: VisualizationState) => state.isPlaying;
const selectSpeed = (state: VisualizationState) => state.speed;
const selectTick = (state: VisualizationState) => state.tick;

export function useAnimationLoop() {
  const isPlaying = useVisualizationStore(selectIsPlaying);
  const speed = useVisualizationStore(selectSpeed);
  const tick = useVisualizationStore(selectTick);

  const frameRef = useRef<number>();
  const lastRef = useRef<number>(0);

  useEffect(() => {
    if (!isPlaying) {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      lastRef.current = 0;
      return;
    }

    const stepLoop = (timestamp: number) => {
      const baseInterval = 350 / Math.max(0.25, speed);
      if (!lastRef.current) {
        lastRef.current = timestamp;
      }
      const delta = timestamp - lastRef.current;
      if (delta >= baseInterval) {
        tick();
        lastRef.current = timestamp;
      }
      frameRef.current = requestAnimationFrame(stepLoop);
    };

    frameRef.current = requestAnimationFrame(stepLoop);

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      lastRef.current = 0;
    };
  }, [isPlaying, speed, tick]);
}
