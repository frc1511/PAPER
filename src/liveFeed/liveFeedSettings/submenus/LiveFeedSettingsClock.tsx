import { Separator } from "@base-ui/react/separator";
import { produce } from "immer";
import { useState } from "react";
import { toTitleCase } from "../../../lib/util.ts";
import LiveFeedClock from "../../LiveFeedClock";
import LiveFeedSettingsFormCombobox from "../formBuilder/LiveFeedSettingsFormCombobox.tsx";
import LiveFeedSettingsFormSelect from "../formBuilder/LiveFeedSettingsFormSelect.tsx";
import LiveFeedSettingsFormSwitch from "../formBuilder/LiveFeedSettingsFormSwitch.tsx";
import LiveFeedSettingsFormToggleGroup from "../formBuilder/LiveFeedSettingsFormToggleGroup";
import LiveFeedSettingsTabs from "../LiveFeedSettingsTabs";
import { LiveFeed } from "../liveFeedConfig.ts";

export default function LiveFeedSettingsClock({
  currentConfig,
  setNewConfig,
}: {
  currentConfig: LiveFeed.Clock.Config;
  setNewConfig: (newConfig: LiveFeed.Clock.Config) => void;
}) {
  const [tempConfig, setTempConfig] =
    useState<LiveFeed.Clock.Config>(currentConfig);

  return (
    <div className="flex gap-3 h-full">
      <LiveFeedSettingsTabs
        rootClassName="min-w-lg"
        tabs={[
          {
            name: "General",
            content: (
              <div className="flex flex-col gap-3 overflow-y-auto">
                <h4 className="text-2xl font-bold">Clock General</h4>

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
                <LiveFeedSettingsFormCombobox
                  options={LiveFeed.Clock.Timezones}
                  title={"Timezone"}
                  defaultValue={tempConfig.timezone ?? "Device Default"}
                  convertToKey={(option) => option}
                  renderOption={(option) => (
                    <p>{option ? option : "Unknown"}</p>
                  )}
                  onValueChange={(selectionArray) =>
                    setTempConfig(
                      produce((draft) => {
                        if (
                          selectionArray === "Device Default" ||
                          !selectionArray
                        ) {
                          draft.timezone = undefined;
                          return;
                        }
                        draft.timezone = selectionArray ?? undefined;
                      }),
                    )
                  }
                />
                <LiveFeedSettingsFormSelect
                  options={LiveFeed.Clock.Locales}
                  title={"Locale"}
                  defaultValue={
                    LiveFeed.Clock.Locales.find(
                      (locale) => locale.value === tempConfig.locale,
                    ) ??
                    LiveFeed.Clock.Locales.find(
                      (locale) => locale.value === "default",
                    )
                  }
                  convertToKey={(option) => option.value}
                  renderOption={(option) => (
                    <p>{option ? option.name : "Unknown"}</p>
                  )}
                  onValueChange={(selectionArray) =>
                    setTempConfig(
                      produce((draft) => {
                        if (selectionArray?.value === "default") {
                          draft.locale = undefined;
                          return;
                        }
                        draft.locale = selectionArray?.value;
                      }),
                    )
                  }
                />
                <button
                  type="button"
                  className="flex px-3 py-1.5 bg-blue-500 w-fit rounded"
                  onClick={() => setNewConfig(tempConfig)}
                >
                  Save Clock Settings
                </button>
              </div>
            ),
          },
          {
            name: "Date",
            content: (
              <div className="flex flex-col gap-3 overflow-y-auto">
                <h4 className="text-2xl font-bold">Date</h4>

                <LiveFeedSettingsFormSwitch
                  title={"Enabled"}
                  currentValue={tempConfig.date.enabled}
                  onCheckedChange={(checked) =>
                    setTempConfig(
                      produce((draft) => {
                        draft.date.enabled = checked;
                      }),
                    )
                  }
                />
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Clock.EraFormats.map(toTitleCase)}
                  title={"Era Format"}
                  currentValue={tempConfig.date.eraFormat}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSet(
                      selectionArray,
                      LiveFeed.Clock.EraFormats,
                      (newFormat) =>
                        setTempConfig(
                          produce((draft) => {
                            draft.date.eraFormat = newFormat;
                          }),
                        ),
                    )
                  }
                />
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Clock.YearFormats.map(toTitleCase)}
                  title={"Year Format"}
                  currentValue={tempConfig.date.yearFormat}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSet(
                      selectionArray,
                      LiveFeed.Clock.YearFormats,
                      (newFormat) =>
                        setTempConfig(
                          produce((draft) => {
                            draft.date.yearFormat = newFormat;
                          }),
                        ),
                    )
                  }
                />
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Clock.MonthFormats.map(toTitleCase)}
                  title={"Month Format"}
                  currentValue={tempConfig.date.monthFormat}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSet(
                      selectionArray,
                      LiveFeed.Clock.MonthFormats,
                      (newFormat) =>
                        setTempConfig(
                          produce((draft) => {
                            draft.date.monthFormat = newFormat;
                          }),
                        ),
                    )
                  }
                />
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Clock.WeekdayFormats.map(toTitleCase)}
                  title={"Weekday Format"}
                  currentValue={tempConfig.date.weekdayFormat}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSet(
                      selectionArray,
                      LiveFeed.Clock.WeekdayFormats,
                      (newFormat) =>
                        setTempConfig(
                          produce((draft) => {
                            draft.date.weekdayFormat = newFormat;
                          }),
                        ),
                    )
                  }
                />
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Clock.DayFormats.map(toTitleCase)}
                  title={"Day Format"}
                  currentValue={tempConfig.date.dayFormat}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSet(
                      selectionArray,
                      LiveFeed.Clock.DayFormats,
                      (newFormat) =>
                        setTempConfig(
                          produce((draft) => {
                            draft.date.dayFormat = newFormat;
                          }),
                        ),
                    )
                  }
                />
              </div>
            ),
          },
          {
            name: "Time",
            content: (
              <div className="flex flex-col gap-3 overflow-y-auto">
                <h4 className="text-2xl font-bold">Time</h4>

                <LiveFeedSettingsFormSwitch
                  title={"Enabled"}
                  currentValue={tempConfig.time.enabled}
                  onCheckedChange={(checked) =>
                    setTempConfig(
                      produce((draft) => {
                        draft.time.enabled = checked;
                      }),
                    )
                  }
                />
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Clock.HourFormats.map(toTitleCase)}
                  title={"Hour Format"}
                  currentValue={tempConfig.time.hourFormat}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSet(
                      selectionArray,
                      LiveFeed.Clock.HourFormats,
                      (newFormat) =>
                        setTempConfig(
                          produce((draft) => {
                            draft.time.hourFormat = newFormat;
                          }),
                        ),
                    )
                  }
                />
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Clock.MinuteFormats.map(toTitleCase)}
                  title={"Minute Format"}
                  currentValue={tempConfig.time.minuteFormat}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSet(
                      selectionArray,
                      LiveFeed.Clock.MinuteFormats,
                      (newFormat) =>
                        setTempConfig(
                          produce((draft) => {
                            draft.time.minuteFormat = newFormat;
                          }),
                        ),
                    )
                  }
                />
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Clock.SecondFormats.map(toTitleCase)}
                  title={"Second Format"}
                  currentValue={tempConfig.time.secondFormat}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSet(
                      selectionArray,
                      LiveFeed.Clock.SecondFormats,
                      (newFormat) =>
                        setTempConfig(
                          produce((draft) => {
                            draft.time.secondFormat = newFormat;
                          }),
                        ),
                    )
                  }
                />
                <LiveFeedSettingsFormToggleGroup
                  options={LiveFeed.Clock.TimezoneFormats.map(toTitleCase)}
                  title={"Timezone Format"}
                  currentValue={tempConfig.time.timezoneFormat}
                  onValueChange={(selectionArray) =>
                    LiveFeed.toggleGroupSet(
                      selectionArray,
                      LiveFeed.Clock.TimezoneFormats,
                      (newFormat) =>
                        setTempConfig(
                          produce((draft) => {
                            draft.time.timezoneFormat = newFormat;
                          }),
                        ),
                    )
                  }
                />
                <LiveFeedSettingsFormSwitch
                  title={"12 Hour Time"}
                  currentValue={tempConfig.time.hour12}
                  onCheckedChange={(checked) =>
                    setTempConfig(
                      produce((draft) => {
                        draft.time.hour12 = checked;
                      }),
                    )
                  }
                />
              </div>
            ),
          },
        ]}
      />
      <Separator orientation="vertical" className="min-w-px bg-gray-800 my-3" />
      <div className="text-nowrap w-full overflow-x-auto overflow-y-hidden flex flex-col justify-between my-3">
        <small className="text-gray-500 italic -mt-0.5">Preview</small>
        <div>
          <LiveFeedClock config={tempConfig} />
        </div>
      </div>
    </div>
  );
}
