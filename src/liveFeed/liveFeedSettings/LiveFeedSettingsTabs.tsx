import { Tabs } from "@base-ui/react/tabs";

const tabClassName =
  "flex items-center justify-start px-4 py-0 w-32 h-12 text-base text-gray-400 data-active:text-white";

const panelClassName =
  "ms-3 max-h-full overflow-y-auto text-sm text-white [[hidden]]:hidden";

export default function LiveFeedSettingsTabs({
  tabs,
  rootClassName,
}: {
  rootClassName?: string;
  tabs: {
    name: string;
    content: React.ReactNode;
  }[];
}) {
  return (
    <Tabs.Root
      className={`w-full h-full overflow-hidden flex ${rootClassName ?? ""}`}
      defaultValue="overview"
      orientation="vertical"
    >
      <Tabs.List className="relative z-1 -me-px flex flex-col">
        {tabs.map((tab) => (
          <Tabs.Tab key={tab.name} className={tabClassName} value={tab.name}>
            {tab.name}
          </Tabs.Tab>
        ))}
        <Tabs.Indicator className="absolute top-0 left-0 -z-1 w-full h-(--active-tab-height) translate-y-(--active-tab-top) border-y border-s rounded-l-md transition-[translate,height] duration-150 ease-in-out border-gray-800 bg-gray-900" />
      </Tabs.List>
      <div className="grid w-full min-h-32 grid-cols-1 border-l border-gray-800 rounded-r-md overflow-auto">
        {tabs.map((tab) => (
          <Tabs.Panel
            key={tab.name}
            className={panelClassName}
            value={tab.name}
          >
            {tab.content}
          </Tabs.Panel>
        ))}
      </div>
    </Tabs.Root>
  );
}
