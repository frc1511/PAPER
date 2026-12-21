import { produce } from "immer";
import { useMemo, useState } from "react";
import { toTitleCase } from "../../../lib/util.ts";
import LiveFeedSettingsFormNumberInput from "../formBuilder/LiveFeedSettingsFormNumberInput.tsx";
import LiveFeedSettingsFormSectionSeperator from "../formBuilder/LiveFeedSettingsFormSectionSeperator.tsx";
import LiveFeedSettingsFormSlider from "../formBuilder/LiveFeedSettingsFormSlider.tsx";
import LiveFeedSettingsFormSwitch from "../formBuilder/LiveFeedSettingsFormSwitch.tsx";
import LiveFeedSettingsFormToggleGroup from "../formBuilder/LiveFeedSettingsFormToggleGroup.tsx";
import { LiveFeed } from "../liveFeedConfig.ts";

export default function LiveFeedSettingsGrid({
  currentConfig,
  setNewConfig,
}: {
  currentConfig: LiveFeed.Grid.Config;
  setNewConfig: (newConfig: LiveFeed.Grid.Config) => void;
}) {
  const [tempConfig, setTempConfig] =
    useState<LiveFeed.Grid.Config>(currentConfig);

  const [breakpointCount, setBreakpointCount] = useState<number>(
    currentConfig.breakpoints.length,
  );

  const pixelsIncrement = useMemo(
    () =>
      tempConfig.breakpoints
        .toSorted((breakpoint) =>
          LiveFeed.Grid.BreakpointNames.indexOf(breakpoint.name),
        )
        .every((element, index, arr) => {
          const prev = arr[index - 1];
          if (!index) return true;
          const prevNameIndex = LiveFeed.Grid.BreakpointNames.indexOf(
            prev.name,
          );
          const currNameIndex = LiveFeed.Grid.BreakpointNames.indexOf(
            element.name,
          );
          return (
            (element.size <= prev.size && prevNameIndex < currNameIndex) ||
            (element.size >= prev.size && prevNameIndex > currNameIndex)
          );
        }),
    [tempConfig.breakpoints],
  );

  return (
    <div className="gap-3 h-full">
      <div className="min-w-lg overflow-y-auto">
        <div className="flex flex-col gap-3">
          <h4 className="text-2xl font-bold">Grid General</h4>

          <LiveFeedSettingsFormSectionSeperator title={"Responsiveness"} />

          <LiveFeedSettingsFormSlider
            min={1}
            max={LiveFeed.Grid.BreakpointNames.length}
            title={"Responsive Breakpoints"}
            defaultValue={tempConfig.breakpoints.length}
            onValueChange={(value) => setBreakpointCount(value)}
          />
          <button
            type="button"
            className="flex px-3 py-1.5 bg-blue-500 w-fit rounded disabled:opacity-30"
            onClick={() => {
              if (tempConfig.breakpoints.length === breakpointCount) return;
              if (tempConfig.breakpoints.length > breakpointCount) {
                setTempConfig(
                  produce((draft) => {
                    let i = 0;
                    while (
                      draft.breakpoints.length !== breakpointCount &&
                      i < 50
                    ) {
                      draft.breakpoints.splice(-1, 1);
                      i++;
                    }
                  }),
                );
                return;
              }
              setTempConfig(
                produce((draft) => {
                  let i = 0;
                  while (
                    draft.breakpoints.length !== breakpointCount &&
                    i < 50
                  ) {
                    const takenBreakpoints = draft.breakpoints.map(
                      (value) => value.name,
                    );
                    const availableBreakpoints =
                      LiveFeed.Grid.BreakpointNames.filter(
                        (breakpoint) => !takenBreakpoints.includes(breakpoint),
                      );
                    if (availableBreakpoints.length <= 0) return;
                    draft.breakpoints.push({
                      name: availableBreakpoints[0],
                      size: 100,
                      cols: 3,
                    });
                    i++;
                  }
                }),
              );
              return;
            }}
            disabled={tempConfig.breakpoints.length === breakpointCount}
          >
            Update Breakpoint Count
          </button>

          <div
            className="grid gap-2 mt-4 max-w-2xl w-full"
            style={{ gridTemplateColumns: "218px 1fr 1fr" }}
          >
            <div className="font-bold">Breakpoint</div>
            <div className="font-bold">Pixels</div>
            <div className="font-bold">Columns</div>
            {tempConfig.breakpoints.map((breakpoint, index) => (
              <>
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Grid.BreakpointNames}
                  title={""}
                  currentValue={breakpoint.name}
                  value={[breakpoint.name]}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSetRaw(
                      selectionArray,
                      LiveFeed.Grid.BreakpointNames,
                      (newValue) =>
                        setTempConfig(
                          produce((draft) => {
                            if (
                              !newValue ||
                              draft.breakpoints[index].name === newValue
                            )
                              return;

                            draft.breakpoints.forEach((breakpoint, i) => {
                              if (breakpoint.name === newValue) {
                                draft.breakpoints[i].name =
                                  draft.breakpoints[index].name;
                              }
                            });
                            draft.breakpoints[index].name = newValue;
                          }),
                        ),
                    )
                  }
                />
                <LiveFeedSettingsFormNumberInput
                  title={""}
                  currentValue={breakpoint.size}
                  min={0}
                  isInvalid={!pixelsIncrement}
                  onValueChange={(newNumber) =>
                    setTempConfig(
                      produce((draft) => {
                        if (!newNumber) {
                          draft.breakpoints[index].size = 0;
                          return;
                        }
                        draft.breakpoints[index].size = newNumber;
                      }),
                    )
                  }
                />
                <LiveFeedSettingsFormNumberInput
                  title={""}
                  currentValue={breakpoint.cols}
                  min={0}
                  onValueChange={(newNumber) =>
                    setTempConfig(
                      produce((draft) => {
                        if (!newNumber) {
                          draft.breakpoints[index].cols = 0;
                          return;
                        }
                        draft.breakpoints[index].cols = newNumber;
                      }),
                    )
                  }
                />
              </>
            ))}
          </div>
          {!pixelsIncrement && (
            <p className="text-red-500 font-semibold">
              Pixel values must increase as the breakpoint name increases
            </p>
          )}
          <LiveFeedSettingsFormNumberInput
            title={"Row Height (Pixels)"}
            currentValue={tempConfig.rowHeight}
            min={0}
            isInvalid={!pixelsIncrement}
            onValueChange={(newNumber) =>
              setTempConfig(
                produce((draft) => {
                  draft.rowHeight = newNumber ?? 0;
                }),
              )
            }
          />

          <LiveFeedSettingsFormSectionSeperator title={"Drag"} />

          <LiveFeedSettingsFormSwitch
            title={"Drag Enabled"}
            currentValue={tempConfig.dragEnabled}
            onCheckedChange={(checked) =>
              setTempConfig(
                produce((draft) => {
                  draft.dragEnabled = checked;
                }),
              )
            }
          />
          <LiveFeedSettingsFormToggleGroup
            options={LiveFeed.Grid.Compactors.map(toTitleCase)}
            title={"Compactor"}
            currentValue={tempConfig.compactor}
            value={[tempConfig.compactor]}
            onValueChange={(selectionArray) =>
              LiveFeed.toggleGroupSet(
                selectionArray,
                LiveFeed.Grid.Compactors,
                (newFormat) =>
                  setTempConfig(
                    produce((draft) => {
                      if (!newFormat) {
                        draft.compactor = "none";
                        return;
                      }
                      draft.compactor = newFormat;
                    }),
                  ),
              )
            }
          />
          <LiveFeedSettingsFormSwitch
            title={"Drag Bounded to Screen"}
            currentValue={tempConfig.dragBounded}
            onCheckedChange={(checked) =>
              setTempConfig(
                produce((draft) => {
                  draft.dragBounded = checked;
                }),
              )
            }
          />

          <LiveFeedSettingsFormSectionSeperator title={"Resize"} />

          <LiveFeedSettingsFormSwitch
            title={"Resize Enabled"}
            currentValue={tempConfig.resizeEnabled}
            onCheckedChange={(checked) =>
              setTempConfig(
                produce((draft) => {
                  draft.resizeEnabled = checked;
                }),
              )
            }
          />
          <LiveFeedSettingsFormToggleGroup
            options={LiveFeed.Grid.ResizeHandles}
            title={"Resize Handles"}
            defaultValue={currentConfig.resizeHandles}
            value={tempConfig.resizeHandles ?? []}
            onValueChange={(selectionArray) =>
              LiveFeed.toggleGroupSetRawList(
                selectionArray,
                LiveFeed.Grid.ResizeHandles,
                (newValues) =>
                  setTempConfig(
                    produce((draft) => {
                      draft.resizeHandles = newValues;
                    }),
                  ),
              )
            }
            multiple
          />
          <button
            type="button"
            className="flex px-3 py-1.5 bg-blue-500 w-fit rounded"
            onClick={() => setNewConfig(tempConfig)}
          >
            Save Pane Settings
          </button>
        </div>
      </div>
    </div>
  );
}
