import { Combobox } from "@base-ui/react/combobox";
import type * as React from "react";
import { MdCheck } from "react-icons/md";
import { CaretUpDownIcon } from "./LiveFeedSettingsFormCarets";

export default function LiveFeedSettingsFormCombobox<Value>({
  options,
  title,
  convertToKey,
  renderOption,
  ...props
}: {
  options: readonly Value[];
  title: string;
  convertToKey: (option: Value) => string;
  renderOption: (option: Value) => React.ReactNode;
} & Combobox.Root.Props<Value> &
  React.RefAttributes<HTMLDivElement>) {
  return (
    <Combobox.Root items={options} itemToStringValue={convertToKey} {...props}>
      <div className="relative flex flex-col gap-1 text-sm leading-5 font-bold text-white">
        <Combobox.Label className="cursor-default text-sm font-bold text-white">
          {title}
        </Combobox.Label>
        <Combobox.InputGroup
          className={
            "flex h-8 w-[16rem] items-center justify-between gap-3 pl-2 pr-1 py-1.5 text-sm border border-gray-800 rounded text-white select-none \
           hover:not-data-disabled:bg-gray-800 \
           active:not-data-disabled:bg-blue-500/30 active:not-data-disabled:border-blue-500 \
           data-pressed:bg-blue-500/30 data-pressed:border-blue-500 \
           data-disabled:border-gray-400 data-disabled:text-gray-400 \
           focus-visible:outline-2 focus-visible:-outline-offset-1 focus-visible:outline-white \
           relative [&>input]:pr-10 has-[.combobox-clear]:[&>input]:pr-[calc(0.5rem+2rem*2)]"
          }
        >
          <Combobox.Input
            required
            placeholder={title}
            className="h-full w-full border-0 bg-transparent text-sm any-pointer-coarse:text-base font-normal text-white outline-none placeholder:text-neutral-500 dark:placeholder:text-neutral-400"
          />
          <div className="absolute right-0 bottom-0 flex h-full items-center justify-center text-neutral-400">
            <Combobox.Trigger
              className="flex h-full w-6 items-center justify-center border-0 bg-transparent p-0 text-neutral-950 dark:text-white"
              aria-label="Open popup"
            >
              <CaretUpDownIcon />
            </Combobox.Trigger>
          </div>
        </Combobox.InputGroup>
      </div>

      <Combobox.Portal>
        <Combobox.Positioner className="outline-none z-10" sideOffset={4}>
          <Combobox.Popup
            className={
              "group min-w-(--anchor-width) origin-(--transform-origin) \
              data-[side=none]:translate-y-px data-[side=none]:min-w-[calc(var(--anchor-width)+1.75rem)] \
              \
              transition-[scale,opacity] duration-100 ease-out \
              \
              data-[side=none]:data-starting-style:scale-100 data-[side=none]:data-starting-style:opacity-100 \
              data-starting-style:scale-[0.95] data-starting-style:opacity-0 \
              \
              data-[side=none]:data-ending-style:transition-none data-[side=none]:data-starting-style:transition-none \
              data-ending-style:scale-[0.95] data-ending-style:opacity-0 \
              \
              bg-clip-padding outline-hidden shadow-black/12 \
              border border-blue-500 rounded \
              bg-gray-800 text-white shadow-none"
            }
          >
            <Combobox.Empty>
              <div className="py-4 pr-4 pl-2 text-sm leading-4 text-neutral-500 dark:text-neutral-400">
                No fruits found.
              </div>
            </Combobox.Empty>
            <Combobox.List className="max-h-[min(22.5rem,var(--available-height))] overflow-y-auto overscroll-contain py-1 scroll-py-1 outline-0 data-empty:p-0">
              {(option: Value) => (
                <Combobox.Item
                  key={convertToKey(option)}
                  value={option}
                  className="group/item grid cursor-default grid-cols-[1rem_1fr] items-start gap-2 py-1.5 pr-4 pl-2.5 text-sm outline-hidden select-none data-highlighted:bg-blue-500/70 data-highlighted:text-white"
                >
                  <Combobox.ItemIndicator className="col-start-1 mt-0.5">
                    <MdCheck />
                  </Combobox.ItemIndicator>
                  <div className="col-start-2 flex flex-col gap-0.5">
                    {renderOption(option)}
                  </div>
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
