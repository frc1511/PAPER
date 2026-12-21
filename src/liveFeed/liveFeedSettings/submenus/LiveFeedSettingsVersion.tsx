import { Separator } from "@base-ui/react/separator";
import { produce } from "immer";
import { useState } from "react";
import LiveFeedVersion from "../../LiveFeedVersion.tsx";
import LiveFeedSettingsFormSectionSeperator from "../formBuilder/LiveFeedSettingsFormSectionSeperator.tsx";
import LiveFeedSettingsFormSwitch from "../formBuilder/LiveFeedSettingsFormSwitch.tsx";
import LiveFeedSettingsFormToggleGroup from "../formBuilder/LiveFeedSettingsFormToggleGroup.tsx";
import { LiveFeed } from "../liveFeedConfig.ts";

export default function LiveFeedSettingsVersion({
  currentConfig,
  setNewConfig,
}: {
  currentConfig: LiveFeed.Version.Config;
  setNewConfig: (newConfig: LiveFeed.Version.Config) => void;
}) {
  const [tempConfig, setTempConfig] =
    useState<LiveFeed.Version.Config>(currentConfig);

  return (
    <div className="flex gap-3 h-full">
      <div className="min-w-lg overflow-y-auto">
        <div className="flex flex-col gap-3">
          <h4 className="text-2xl font-bold">Version General</h4>

          <LiveFeedSettingsFormSwitch
            title={"Enabled"}
            currentValue={tempConfig.enabled}
            onCheckedChange={(checked) =>
              setTempConfig(
                produce((draft) => {
                  draft.enabled = checked;
                }),
              )
            }
          />

          <LiveFeedSettingsFormSectionSeperator title={"Version"} />

          <LiveFeedSettingsFormSwitch
            title={"Show PAPER"}
            currentValue={tempConfig.showPAPER}
            onCheckedChange={(checked) =>
              setTempConfig(
                produce((draft) => {
                  draft.showPAPER = checked;
                }),
              )
            }
          />
          <LiveFeedSettingsFormToggleGroup
            options={LiveFeed.Version.Prefix}
            title={"Version Prefix"}
            currentValue={tempConfig.prefix}
            useRaw={true}
            onValueChange={(selectionArray) =>
              LiveFeed.toggleGroupSetRaw(
                selectionArray,
                LiveFeed.Version.Prefix,
                (newFormat) =>
                  setTempConfig(
                    produce((draft) => {
                      draft.prefix = newFormat;
                    }),
                  ),
              )
            }
          />
          <LiveFeedSettingsFormSwitch
            title={"Show Version"}
            currentValue={tempConfig.showVersion}
            onCheckedChange={(checked) =>
              setTempConfig(
                produce((draft) => {
                  draft.showVersion = checked;
                }),
              )
            }
          />

          <LiveFeedSettingsFormSectionSeperator title={"Hash"} />

          <LiveFeedSettingsFormToggleGroup
            options={LiveFeed.Version.Hash}
            title={"Hash Prefix"}
            currentValue={tempConfig.hash}
            useRaw={true}
            onValueChange={(selectionArray) =>
              LiveFeed.toggleGroupSetRaw(
                selectionArray,
                LiveFeed.Version.Hash,
                (newFormat) =>
                  setTempConfig(
                    produce((draft) => {
                      draft.hash = newFormat;
                    }),
                  ),
              )
            }
          />
          <LiveFeedSettingsFormSwitch
            title={"Show Hash"}
            currentValue={tempConfig.showHash}
            onCheckedChange={(checked) =>
              setTempConfig(
                produce((draft) => {
                  draft.showHash = checked;
                }),
              )
            }
          />
          <LiveFeedSettingsFormSwitch
            title={"Show Modifications"}
            currentValue={tempConfig.showModified}
            onCheckedChange={(checked) =>
              setTempConfig(
                produce((draft) => {
                  draft.showModified = checked;
                }),
              )
            }
          />

          <LiveFeedSettingsFormSectionSeperator title={"IDs"} />

          <LiveFeedSettingsFormToggleGroup
            options={LiveFeed.Version.UserId}
            title={"User ID"}
            currentValue={tempConfig.userId}
            useRaw={true}
            onValueChange={(selectionArray) =>
              LiveFeed.toggleGroupSetRaw(
                selectionArray,
                LiveFeed.Version.UserId,
                (newFormat) =>
                  setTempConfig(
                    produce((draft) => {
                      draft.userId = newFormat;
                    }),
                  ),
              )
            }
          />
          <LiveFeedSettingsFormToggleGroup
            options={LiveFeed.Version.Fingerprint}
            title={"Unique Device ID"}
            currentValue={tempConfig.fingerprint}
            useRaw={true}
            onValueChange={(selectionArray) =>
              LiveFeed.toggleGroupSetRaw(
                selectionArray,
                LiveFeed.Version.Fingerprint,
                (newFormat) =>
                  setTempConfig(
                    produce((draft) => {
                      draft.fingerprint = newFormat;
                    }),
                  ),
              )
            }
          />
          <button
            type="button"
            className="flex px-3 py-1.5 bg-blue-500 w-fit rounded"
            onClick={() => setNewConfig(tempConfig)}
          >
            Save Version Settings
          </button>
        </div>
      </div>
      <Separator orientation="vertical" className="min-w-px bg-gray-800 my-3" />
      <div className="text-nowrap w-full overflow-x-auto overflow-y-hidden flex flex-col justify-between my-3">
        <small className="text-gray-500 italic -mt-0.5">Preview</small>
        <div>
          <LiveFeedVersion config={tempConfig} />
        </div>
      </div>
    </div>
  );
}
