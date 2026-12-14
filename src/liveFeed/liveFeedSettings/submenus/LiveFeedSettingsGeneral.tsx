import { produce } from "immer";
import { useState } from "react";
import { toTitleCase } from "../../../lib/util.ts";
import LiveFeedSettingsFormSwitch from "../formBuilder/LiveFeedSettingsFormSwitch.tsx";
import LiveFeedSettingsFormToggleGroup from "../formBuilder/LiveFeedSettingsFormToggleGroup.tsx";
import { LiveFeed } from "../liveFeedConfig.ts";

export default function LiveFeedSettingsGeneral({
  currentConfig,
  setNewConfig,
}: {
  currentConfig: LiveFeed.Config;
  setNewConfig: (newConfig: LiveFeed.Config) => void;
}) {
  const [tempConfig, setTempConfig] = useState<LiveFeed.Config>(currentConfig);

  return (
    <div className="flex gap-3 h-full">
      <div className="overflow-y-scroll">
        <div className="flex flex-col gap-3">
          <h4 className="text-2xl font-bold">General</h4>

          <LiveFeedSettingsFormToggleGroup
            options={LiveFeed.StatusBarPositions.map(toTitleCase)}
            title={"Status Bar Postion"}
            currentValue={tempConfig.statusBarPosition}
            value={[tempConfig.statusBarPosition]}
            onValueChange={(selectionArray) =>
              LiveFeed.toggleGroupSet(
                selectionArray,
                LiveFeed.StatusBarPositions,
                (newFormat) =>
                  setTempConfig(
                    produce((draft) => {
                      if (!newFormat) {
                        draft.statusBarPosition = "top";
                        return;
                      }
                      draft.statusBarPosition = newFormat;
                    }),
                  ),
              )
            }
          />
          <LiveFeedSettingsFormSwitch
            title={
              "Use subscription queries instead of filters for feeds (AST Interpreter)"
            }
            currentValue={false}
            disabled
            onCheckedChange={(_) => {}}
          />

          <button
            type="button"
            className="flex px-3 py-1.5 bg-blue-500 w-fit rounded"
            onClick={() => setNewConfig(tempConfig)}
          >
            Save General Settings
          </button>
        </div>
      </div>
    </div>
  );
}
