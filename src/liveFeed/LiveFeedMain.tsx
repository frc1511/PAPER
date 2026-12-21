import { useState } from "react";
import { cnw } from "../lib/tailwindUtil";
import LiveFeedClock from "./LiveFeedClock";
import LiveFeedGrid from "./LiveFeedGrid";
import PartCounter from "./LiveFeedPartCounter";
import LiveFeedVersion from "./LiveFeedVersion";
import LiveFeedSettings from "./liveFeedSettings/LiveFeedSettings";
import LiveFeedSettingsButton from "./liveFeedSettings/LiveFeedSettingsButton";
import type { LiveFeed } from "./liveFeedSettings/liveFeedConfig";

export default function LiveFeedMain() {
  const [liveFeedConfig, setLiveFeedConfig] = useState<LiveFeed.Config>({
    statusBarPosition: "top",
    version: {
      enabled: true,
      showPAPER: true,
      prefix: "v",
      hash: " @ ",
      userId: "Full",
      fingerprint: "Minimal",
      showVersion: true,
      showHash: true,
      showModified: true,
    },
    clock: {
      enabled: true,
      timezone: undefined,
      locale: undefined,
      date: {
        enabled: true,
        eraFormat: "short",
        yearFormat: "numeric",
        monthFormat: "long",
        weekdayFormat: "long",
        dayFormat: "numeric",
      },
      time: {
        enabled: true,
        hourFormat: "2-digit",
        minuteFormat: "2-digit",
        secondFormat: "2-digit",
        timezoneFormat: undefined,
        hour12: true,
      },
    },
    grid: {
      breakpoints: [
        {
          name: "lg",
          size: 1200,
          cols: 12,
        },
        {
          name: "md",
          size: 996,
          cols: 10,
        },
      ],
      rowHeight: 100,
      resizeHandles: ["s", "w", "e", "n", "sw", "nw", "se", "ne"],
      compactor: "vertical",
      dragEnabled: true,
      dragBounded: false,
      resizeEnabled: true,
    },
  });

  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  return (
    <div
      className={cnw(
        "flex-1 pb-5 flex h-dvh overflow-y-auto",
        "flex-col",
        liveFeedConfig.statusBarPosition === "top",
        "flex-col-reverse",
        liveFeedConfig.statusBarPosition === "bottom",
        "flex-row-reverse",
        liveFeedConfig.statusBarPosition === "right",
      )}
    >
      <div
        className={cnw(
          "flex justify-even px-5",
          "flex-col h-dvh",
          ["left", "right"].includes(liveFeedConfig.statusBarPosition),
        )}
      >
        <div className="flex-1 pt-5">
          <LiveFeedClock config={liveFeedConfig.clock} />
        </div>
        <small
          className={cnw(
            "flex-1 text-center text-gray-500 pt-1 hidden lg:block",
            "lg:flex flex-col justify-center py-5 text-start",
            liveFeedConfig.statusBarPosition !== "top",
            "text-end!",
            liveFeedConfig.statusBarPosition === "right",
            "text-center! items-center pb-0",
            liveFeedConfig.statusBarPosition === "bottom",
          )}
        >
          <LiveFeedVersion config={liveFeedConfig.version} />
        </small>
        <div
          className={cnw(
            "flex-1 text-right pt-5",
            "flex flex-col justify-end py-5 items-start",
            ["left", "right"].includes(liveFeedConfig.statusBarPosition),
            "items-end!",
            liveFeedConfig.statusBarPosition === "right",
          )}
        >
          <h3 className="text-base md:text-xl">Parts</h3>
          <PartCounter />
        </div>
      </div>
      <LiveFeedGrid gridConfig={liveFeedConfig.grid} />
      <LiveFeedSettingsButton openModal={() => setSettingsOpen(true)} />
      <LiveFeedSettings
        liveFeedConfig={liveFeedConfig}
        setLiveFeedConfig={setLiveFeedConfig}
        openModal={settingsOpen}
        setOpenModal={setSettingsOpen}
      />
    </div>
  );
}
