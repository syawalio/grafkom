import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useVisualizationStore, type VisualizationState } from "@/lib/store";

const selectMode = (state: VisualizationState) => state.mode;
const selectLineMeta = (state: VisualizationState) => state.lineMeta;
const selectLinePixels = (state: VisualizationState) => state.linePixels;
const selectCircleMeta = (state: VisualizationState) => state.circleMeta;
const selectCirclePixels = (state: VisualizationState) => state.circlePixels;
const selectEllipseMeta = (state: VisualizationState) => state.ellipseMeta;
const selectEllipsePixels = (state: VisualizationState) => state.ellipsePixels;

export function StatsPanel() {
  const mode = useVisualizationStore(selectMode);
  const lineMeta = useVisualizationStore(selectLineMeta);
  const linePixels = useVisualizationStore(selectLinePixels);
  const circleMeta = useVisualizationStore(selectCircleMeta);
  const circlePixels = useVisualizationStore(selectCirclePixels);
  const ellipseMeta = useVisualizationStore(selectEllipseMeta);
  const ellipsePixels = useVisualizationStore(selectEllipsePixels);

  if (mode === "line") {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {(["dda", "bresenham", "gradient"] as const).map((algo) => {
          const meta = lineMeta[algo];
          const pixels = linePixels[algo];
          return (
            <Card key={algo} data-testid={`line-stats-${algo}`}>
              <CardHeader>
                <CardTitle>{algo.toUpperCase()}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                {meta ? (
                  <>
                    <Stat label="Langkah" value={meta.steps} />
                    <Stat label="Pixel Digambar" value={pixels.length} />
                    <Stat label="Waktu" value={`${meta.time_ms.toFixed(3)} ms`} />
                    <Stat
                      label="Bounds"
                      value={`x:${meta.bounds.minX}-${meta.bounds.maxX}, y:${meta.bounds.minY}-${meta.bounds.maxY}`}
                    />
                    <Stat label="Int Ops" value={meta.int_ops ?? "-"} />
                    <Stat label="Float Ops" value={meta.float_ops ?? "-"} />
                  </>
                ) : (
                  <p className="text-muted-foreground">Belum ada data.</p>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    );
  }

  if (mode === "circle") {
    return (
      <Card data-testid="circle-stats">
        <CardHeader>
          <CardTitle>Midpoint Circle</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          {circleMeta ? (
            <>
              <Stat label="Langkah" value={circleMeta.steps} />
              <Stat label="Pixel Digambar" value={circlePixels.length} />
              <Stat label="Waktu" value={`${circleMeta.time_ms.toFixed(3)} ms`} />
              <Stat label="Simetri" value={circleMeta.symmetry} />
              <Stat label="Int Ops" value={circleMeta.int_ops ?? "-"} />
            </>
          ) : (
            <p className="text-muted-foreground">Belum ada data.</p>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="ellipse-stats">
      <CardHeader>
        <CardTitle>Midpoint Ellipse</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        {ellipseMeta ? (
          <>
            <Stat label="Langkah" value={ellipseMeta.steps} />
            <Stat label="Pixel Digambar" value={ellipsePixels.length} />
            <Stat label="Waktu" value={`${ellipseMeta.time_ms.toFixed(3)} ms`} />
            <Stat label="Simetri" value={ellipseMeta.symmetry} />
            <Stat label="Int Ops" value={ellipseMeta.int_ops ?? "-"} />
          </>
        ) : (
          <p className="text-muted-foreground">Belum ada data.</p>
        )}
      </CardContent>
    </Card>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
