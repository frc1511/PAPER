import { Tabs } from "@base-ui/react/tabs";
import { useState } from "react";
import type { PAWSModification } from "../../lib/PAWSExcelInterpreter";
import PAWSCheckStep from "./steps/PAWSCheckStep";
import PAWSCopyStep from "./steps/PAWSCopyStep";
import PAWSPasteStep from "./steps/PAWSPasteStep";
import PAWSSyncStep from "./steps/PAWSSyncStep";

export default function PAWSTabs() {
  const [modifications, setModifications] = useState<PAWSModification[] | null>(
    null,
  );

  return (
    <Tabs.Root className="w-full h-full flex flex-col" defaultValue="paste">
      <Tabs.List className="relative z-1 -mb-px flex gap-1">
        <Tabs.Tab className={tabClassName} value="paste">
          Paste
        </Tabs.Tab>
        <Tabs.Tab
          className={tabClassName}
          value="check"
          disabled={!modifications}
        >
          Check
        </Tabs.Tab>
        <Tabs.Tab
          className={tabClassName}
          value="sync"
          disabled={!modifications}
        >
          Sync
        </Tabs.Tab>
        <Tabs.Tab
          className={tabClassName}
          value="copy"
          disabled={!modifications}
        >
          Copy
        </Tabs.Tab>
        <Tabs.Indicator className="absolute top-0 left-0 -z-1 h-full w-(--active-tab-width) translate-x-(--active-tab-left) border-x border-t rounded-t-md transition-[translate,height] duration-150 ease-in-out border-gray-800 bg-gray-900" />
      </Tabs.List>
      <div className="relative grid h-full w-full grid-cols-1 overflow-hidden border bg-gray-900 border-gray-800 rounded-b">
        <Tabs.Panel className={panelClassName} value="paste">
          <PAWSPasteStep setModifications={setModifications} />
        </Tabs.Panel>
        <Tabs.Panel className={panelClassName} value="check">
          <PAWSCheckStep modifications={modifications ?? []} />
        </Tabs.Panel>
        <Tabs.Panel className={panelClassName} value="sync">
          <PAWSSyncStep />
        </Tabs.Panel>
        <Tabs.Panel className={panelClassName} value="copy">
          <PAWSCopyStep />
        </Tabs.Panel>
      </div>
    </Tabs.Root>
  );
}

const tabClassName =
  "flex items-center justify-center px-4 py-0 w-32 h-12 text-base text-gray-400 data-active:text-white";

const panelClassName =
  "col-start-1 row-start-1 p-4 text-start text-sm text-neutral-950 outline-none focus-visible:z-1 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-1 focus-visible:outline-neutral-950 dark:focus-visible:outline-white dark:text-white " +
  "[transition:opacity_175ms_ease,translate_500ms_cubic-bezier(0.3,1,.36,1)] " +
  "data-starting-style:opacity-20 data-ending-style:opacity-20 " +
  "motion-safe:data-starting-style:data-[activation-direction=left]:translate-x-[-100%] " +
  "motion-safe:data-starting-style:data-[activation-direction=right]:translate-x-[100%] " +
  "motion-safe:data-ending-style:data-[activation-direction=left]:translate-x-[100%] " +
  "motion-safe:data-ending-style:data-[activation-direction=right]:translate-x-[-100%]";
