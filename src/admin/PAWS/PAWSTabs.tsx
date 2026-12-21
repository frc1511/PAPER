import { Tabs } from "@base-ui/react/tabs";
import { useState } from "react";
import type {
  PAWSData,
  PAWSFinalData,
  PAWSRawTableData,
} from "../../lib/PAWS/types";
import PAWSCheckStep from "./steps/PAWSCheckStep";
import PAWSCopyStep from "./steps/PAWSCopyStep";
import PAWSPasteStep from "./steps/PAWSPasteStep";
import PAWSSyncStep from "./steps/PAWSSyncStep";

export default function PAWSTabs() {
  const [modifications, setModifications] = useState<PAWSData[] | null>(null);
  const [rawTableData, setRawTableData] = useState<PAWSRawTableData | null>(
    null,
  );
  const [hasBlessing, setBlessing] = useState<boolean>(false); // Blessing to set the worker service in motion
  const [tab, setTab] = useState<number>(0);
  const [finalData, setFinalData] = useState<PAWSFinalData[] | null>(null);

  return (
    <Tabs.Root
      value={tab}
      className="w-full overflow-y-auto h-full flex flex-col"
      onValueChange={setTab}
    >
      <Tabs.List className="relative z-1 -mb-px flex gap-1">
        <Tabs.Tab className={tabClassName} value={0}>
          Paste
        </Tabs.Tab>
        <Tabs.Tab className={tabClassName} value={1} disabled={!modifications}>
          Check
        </Tabs.Tab>
        <Tabs.Tab
          className={tabClassName}
          value={2}
          disabled={!modifications || !hasBlessing}
        >
          Sync
        </Tabs.Tab>
        <Tabs.Tab
          className={tabClassName}
          value={3}
          disabled={!modifications || !hasBlessing || !finalData}
        >
          Copy
        </Tabs.Tab>
        <Tabs.Indicator className="absolute top-0 left-0 -z-1 h-full w-(--active-tab-width) translate-x-(--active-tab-left) border-x border-t rounded-t-md transition-[translate,height] duration-150 ease-in-out border-gray-800 bg-gray-900" />
      </Tabs.List>
      <div className="relative grid h-full w-full grid-cols-1 overflow-hidden border bg-gray-900 border-gray-800 rounded-b">
        <Tabs.Panel className={panelClassName} value={0}>
          <PAWSPasteStep
            setModifications={setModifications}
            setTab={setTab}
            setRawTableData={setRawTableData}
          />
        </Tabs.Panel>
        <Tabs.Panel className={panelClassName} value={1}>
          <PAWSCheckStep
            modifications={modifications ?? []}
            setBlessing={setBlessing}
            setTab={setTab}
          />
        </Tabs.Panel>
        <Tabs.Panel className={panelClassName} value={2} keepMounted>
          <PAWSSyncStep
            modifications={modifications ?? []}
            rawTableData={rawTableData}
            blessed={hasBlessing}
            setTab={setTab}
            setFinalData={setFinalData}
          />
        </Tabs.Panel>
        <Tabs.Panel className={panelClassName} value={3} keepMounted>
          <PAWSCopyStep
            finalData={finalData ?? []}
            rawTableData={rawTableData}
          />
        </Tabs.Panel>
      </div>
    </Tabs.Root>
  );
}

const tabClassName =
  "flex items-center justify-center px-4 py-0 w-32 h-12 text-base text-gray-400 data-active:text-white";

const panelClassName =
  "h-full min-h-0 col-start-1 row-start-1 text-start text-sm text-neutral-950 outline-none overflow-y-scorll focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-neutral-950 dark:focus-visible:outline-white dark:text-white " +
  "[transition:opacity_175ms_ease,translate_500ms_cubic-bezier(0.3,1,.36,1)] " +
  "data-starting-style:opacity-20 data-ending-style:opacity-20 " +
  "motion-safe:data-starting-style:data-[activation-direction=left]:translate-x-[-100%] " +
  "motion-safe:data-starting-style:data-[activation-direction=right]:translate-x-[100%] " +
  "motion-safe:data-ending-style:data-[activation-direction=left]:translate-x-[100%] " +
  "motion-safe:data-ending-style:data-[activation-direction=right]:translate-x-[-100%]";
