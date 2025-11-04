import { useEffect } from "react";

import { PauseIcon, PlayIcon, StepForwardIcon, RotateCcwIcon } from "lucide-react";

import { useAnimationLoop } from "@/hooks/useAnimationLoop";
import { useVisualizationStore, type VisualizationState } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";

const selectIsPlaying = (state: VisualizationState) => state.isPlaying;
const selectPlay = (state: VisualizationState) => state.play;
const selectStop = (state: VisualizationState) => state.stop;
const selectTick = (state: VisualizationState) => state.tick;
const selectResetPlayback = (state: VisualizationState) => state.resetPlayback;
const selectSpeed = (state: VisualizationState) => state.speed;
const selectSetSpeed = (state: VisualizationState) => state.setSpeed;
const selectCurrentStep = (state: VisualizationState) => state.currentStep;
const selectMaxStep = (state: VisualizationState) => state.maxStep;

export function AnimationControls() {
  const isPlaying = useVisualizationStore(selectIsPlaying);
  const play = useVisualizationStore(selectPlay);
  const stop = useVisualizationStore(selectStop);
  const tick = useVisualizationStore(selectTick);
  const resetPlayback = useVisualizationStore(selectResetPlayback);
  const speed = useVisualizationStore(selectSpeed);
  const setSpeed = useVisualizationStore(selectSetSpeed);
  const currentStep = useVisualizationStore(selectCurrentStep);
  const maxStep = useVisualizationStore(selectMaxStep);

  useAnimationLoop();

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (event.code === "Space") {
        event.preventDefault();
        if (isPlaying) {
          stop();
        } else {
          play();
        }
      }
      if (event.key.toLowerCase() === "n") {
        event.preventDefault();
        tick();
      }
      if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        resetPlayback();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isPlaying, play, resetPlayback, stop, tick]);

  const max = maxStep();

  return (
    <div className="flex flex-col gap-4 rounded-md border border-border bg-card p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="default"
          size="icon"
          onClick={() => {
            if (isPlaying) {
              stop();
            } else {
              play();
            }
          }}
        >
          {isPlaying ? <PauseIcon className="h-4 w-4" /> : <PlayIcon className="h-4 w-4" />}
        </Button>
        <Button variant="outline" size="icon" onClick={tick}>
          <StepForwardIcon className="h-4 w-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={resetPlayback}>
          <RotateCcwIcon className="h-4 w-4" />
        </Button>
        <span className="ml-auto text-sm text-muted-foreground">
          Step {max === 0 ? 0 : Math.min(currentStep + 1, max)} / {max}
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Kecepatan</span>
          <span>{speed.toFixed(2)}x</span>
        </div>
        <Slider
          min={0.25}
          max={3}
          step={0.25}
          value={[speed]}
          onValueChange={([value]) => {
            const next = Number(value.toFixed(2));
            if (next !== speed) {
              setSpeed(next);
            }
          }}
        />
      </div>
    </div>
  );
}
