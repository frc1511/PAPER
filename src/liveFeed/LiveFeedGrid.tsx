import type { VisualFeed } from "../lib/networking/types";
import { USD } from "../lib/unifiedStaticData";
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import {
  horizontalCompactor,
  noCompactor,
  type ResizeHandleAxis,
  Responsive,
  useContainerWidth,
  verticalCompactor,
} from "react-grid-layout";
import LiveFeed from "./LiveFeed";
import type { LiveFeed as LiveFeedType } from "./liveFeedSettings/liveFeedConfig";
import "./LiveFeedGrid.css";
import { useMemo } from "react";
import { ASTFilterSolvesTrue } from "../lib/AST/AST";
import { condition } from "../lib/AST/filterSpecBuilder";
import PAPERContext from "../lib/AST/PAPERcontext";

const visualFeeds: VisualFeed[] = USD.machines.map((machine, i) => {
  return {
    feedID: `machine${machine}`,
    name: USD.machineMapping[machine],
    hookFeed: true,
    hookFeedId: "allParts",
    hookCondition: (task) => {
      return ASTFilterSolvesTrue(
        condition(
          "task.machine",
          "eq",
          `machine.${USD.machineMapping[machine].replaceAll(" ", "_")}`,
        ),
        PAPERContext(task),
      );
    },
    position: { x: (i * 6) % 12, y: 0, w: 6, h: 2, static: false },
  };
});

export default function LiveFeedGrid({
  gridConfig,
}: {
  gridConfig: LiveFeedType.Grid.Config;
}) {
  const { width, containerRef, mounted } = useContainerWidth();

  const compactor = useMemo(() => {
    switch (gridConfig.compactor) {
      case "horizonatal":
        return horizontalCompactor;
      case "vertical":
        return verticalCompactor;
      default:
        return noCompactor;
    }
  }, [gridConfig.compactor]);

  return (
    <div ref={containerRef} className="flex-1">
      {mounted && (
        <Responsive
          breakpoints={Object.fromEntries(
            gridConfig.breakpoints.map((breakpoint) => [
              breakpoint.name,
              breakpoint.size,
            ]),
          )}
          cols={Object.fromEntries(
            gridConfig.breakpoints.map((breakpoint) => [
              breakpoint.name,
              breakpoint.cols,
            ]),
          )}
          width={width}
          dragConfig={{
            enabled: gridConfig.dragEnabled,
            bounded: gridConfig.dragBounded,
          }}
          rowHeight={gridConfig.rowHeight}
          compactor={compactor}
          resizeConfig={{
            enabled: gridConfig.resizeEnabled,
            handles: gridConfig.resizeHandles,
            handleComponent: (
              axis: ResizeHandleAxis,
              ref: React.Ref<HTMLSpanElement>,
            ) => (
              <span
                ref={ref}
                className={`react-resizable-handle react-resizable-handle-${axis}`}
              />
            ),
          }}
        >
          {visualFeeds.map((feed, i) => (
            <div key={i.toString()} data-grid={feed.position}>
              <LiveFeed feedSettings={feed} />
            </div>
          ))}
        </Responsive>
      )}
    </div>
  );
}
