import { Separator } from "@base-ui/react";
import { Tooltip } from "@base-ui/react/tooltip";
import { type Dispatch, useState } from "react";
import {
  MdAdd,
  MdCheck,
  MdCheckCircle,
  MdDangerous,
  MdDoNotDisturb,
  MdRefresh,
  MdSaveAs,
  MdSkipNext,
  MdWarning,
} from "react-icons/md";
import type { PAWSData } from "../../../lib/PAWS/types";
import { USD } from "../../../lib/unifiedStaticData";
import { firstCaps } from "../../../lib/util";

const qtyWarnHandle = Tooltip.createHandle();
const readyWarnHandle = Tooltip.createHandle();
const errorHandle = Tooltip.createHandle();
const okHandle = Tooltip.createHandle();
const ignoredNotReadyHandle = Tooltip.createHandle();
const ignoredPartIDHandle = Tooltip.createHandle();

function TooltipPopover({
  handle,
  content,
}: {
  handle: Tooltip.Handle<unknown>;
  content: React.ReactNode;
}) {
  const popupClass =
    "relative flex flex-col \
    border rounded px-3 py-2 text-sm \
    origin-[var(--transform-origin)] shadow-[0.25rem_0.25rem_0] shadow-black/12 \
    transition-[transform,opacity] duration-100 ease-out \
    data-ending-style:opacity-0 data-ending-style:[transform:scale(0.90)] data-instant:transition-none \
    data-starting-style:opacity-0 data-starting-style:[transform:scale(0.90)] \
    border-gray-700 bg-gray-900 text-white";
  const arrowClass =
    "relative block w-3 h-1.5 overflow-clip \
    data-[side=bottom]:top-[-6px] \
    data-[side=left]:right-[-9px] data-[side=left]:rotate-90 \
    data-[side=right]:left-[-9px] data-[side=right]:-rotate-90 \
    data-[side=top]:bottom-[-6px] data-[side=top]:rotate-180 \
    before:content-[''] before:absolute before:bottom-0 before:left-1/2 before:w-[calc(6px*sqrt(2))] before:h-[calc(6px*sqrt(2))] \
    before:bg-gray-900 before:border before:border-gray-700 before:[transform:translate(-50%,50%)_rotate(45deg)]";

  return (
    <Tooltip.Root handle={handle}>
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={11} className={"z-10"}>
          <Tooltip.Popup className={popupClass}>
            <Tooltip.Arrow className={arrowClass} />
            {content}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export default function PAWSCheckStep({
  modifications,
  setBlessing,
  setTab,
}: {
  modifications: PAWSData[];
  setBlessing: Dispatch<React.SetStateAction<boolean>>;
  setTab: Dispatch<React.SetStateAction<number>>;
}) {
  const addedParts = modifications.filter(
    (mod) => mod.success && mod.type === "new",
  );
  const problimaticParts = modifications.filter(
    (mod) => !mod.success && mod.type === "error",
  );
  const checkupParts = modifications.filter(
    (mod) => mod.success && mod.type === "old",
  );
  const ignoringParts = modifications.filter(
    (mod) =>
      !mod.success &&
      (mod.type === "partNotAssigned" || mod.type === "partNotReady"),
  );
  const skippedRows = modifications.filter(
    (mod) => !mod.success && mod.type === "rowSkipped",
  );

  const [showSkipped, setShowSkipped] = useState(false);

  return (
    <Tooltip.Provider delay={100}>
      <div className="flex gap-3 h-full w-full">
        <div className="overflow-y-auto w-full">
          <div className="flex flex-col gap-3 p-4">
            <h4 className="text-2xl font-bold">Step #2</h4>
            <p>
              Check that this is what you <b>intend</b> to perform
            </p>
            <Separator
              orientation="horizontal"
              className="mt-2 h-px bg-gray-800"
            />
            <h5 className="text-lg font-semibold flex justify-between">
              Adding
              <span className="flex items-center gap-1 bg-green-700 text-white px-2 font-bold">
                <MdAdd className="mt-px" />
                {addedParts.length}
              </span>
            </h5>
            <div className="grid grid-cols-[9ch_minmax(0,1fr)_8ch_15ch] border border-gray-700 rounded">
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Part
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Name
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Qty
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Process
              </div>
              {addedParts.map((mod) => (
                <>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.pid}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.name}
                    {mod.qtyWarning ? (
                      <Tooltip.Trigger
                        handle={qtyWarnHandle}
                        aria-label="Warn: Qty columns should all have a value"
                      >
                        <MdWarning className="text-yellow-500 text-lg" />
                      </Tooltip.Trigger>
                    ) : (
                      <Tooltip.Trigger handle={okHandle} aria-label="Part ok">
                        <MdCheckCircle className="text-green-500 text-lg" />
                      </Tooltip.Trigger>
                    )}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.qty}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {USD.machineMapping[mod.machine]}
                  </div>
                </>
              ))}
            </div>

            <Separator
              orientation="horizontal"
              className="mt-2 h-px bg-gray-800"
            />
            <h5 className="text-lg font-semibold flex justify-between">
              Problimatic
              <span className="flex items-center gap-1 bg-red-700 text-white px-2 font-bold">
                <MdDangerous className="mt-px" />
                {problimaticParts.length}
              </span>
            </h5>
            <div className="grid grid-cols-[9ch_9ch_minmax(0,1fr)_minmax(0,1fr)] border border-gray-700 rounded">
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Row
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Part
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Name
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Error
              </div>
              {problimaticParts.map((mod) => (
                <>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    Row {mod.row}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.pid}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.name}
                    <Tooltip.Trigger
                      handle={errorHandle}
                      aria-label="There was an error and this part will not be added to PAPER."
                    >
                      <MdDangerous className="text-red-500 text-lg" />
                    </Tooltip.Trigger>
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {firstCaps(mod.reason)}
                  </div>
                </>
              ))}
            </div>

            <Separator
              orientation="horizontal"
              className="mt-2 h-px bg-gray-800"
            />
            <h5 className="text-lg font-semibold flex justify-between">
              Checkups
              <span className="flex items-center gap-1 bg-yellow-500 text-black px-2 font-bold">
                <MdRefresh className="mt-px" />
                {checkupParts.length}
              </span>
            </h5>
            <div className="grid grid-cols-[9ch_minmax(0,1fr)] border border-gray-700 rounded">
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Part
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Name
              </div>
              {checkupParts.map((mod) => (
                <>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.pid}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.name}
                    {mod.ingestWarning ? (
                      <Tooltip.Trigger
                        handle={readyWarnHandle}
                        aria-label="Warn: Parsing found that this part had been marked as not ready but had been ingested"
                      >
                        <MdWarning className="text-yellow-500 text-lg" />
                      </Tooltip.Trigger>
                    ) : (
                      <Tooltip.Trigger handle={okHandle} aria-label="Part ok">
                        <MdCheckCircle className="text-green-500 text-lg" />
                      </Tooltip.Trigger>
                    )}
                  </div>
                </>
              ))}
            </div>

            <Separator
              orientation="horizontal"
              className="mt-2 h-px bg-gray-800"
            />
            <h5 className="text-lg font-semibold flex justify-between">
              Ignoring
              <span className="flex items-center gap-1 bg-gray-500 text-white px-2 font-bold">
                <MdDoNotDisturb className="mt-px" />
                {ignoringParts.length}
              </span>
            </h5>
            <div className="grid grid-cols-[9ch_minmax(0,1fr)] border border-gray-700 rounded">
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Part
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Name
              </div>
              {ignoringParts.map((mod) => (
                <>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.pid}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.name}
                    <Tooltip.Trigger
                      handle={
                        mod.type === "partNotReady"
                          ? ignoredNotReadyHandle
                          : ignoredPartIDHandle
                      }
                      aria-label="Part is being ignored"
                    >
                      <MdDoNotDisturb className="text-gray-500 text-lg" />
                    </Tooltip.Trigger>
                  </div>
                </>
              ))}
            </div>

            <Separator
              orientation="horizontal"
              className="mt-2 h-px bg-gray-800"
            />
            <h5 className="text-lg font-semibold flex justify-between">
              Skipped
              <div className="flex gap-3">
                <label className="text-sm flex gap-1 items-center justify-center">
                  <span className="relative flex size-5 shrink-0 items-center justify-center">
                    <input
                      className="peer size-full appearance-none rounded border border-gray-800 bg-gray-900 cursor-pointer transition-colors \
                      group-hover:border-blue-400 checked:border-blue-500 checked:bg-blue-500 \
                      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
                      type="checkbox"
                      onChange={(e) => setShowSkipped(e.target.checked)}
                    />
                    <MdCheck
                      aria-hidden="true"
                      className="pointer-events-none absolute size-4 text-white opacity-0 scale-50 transition peer-checked:opacity-100 peer-checked:scale-100"
                    />
                  </span>
                  Show Empty
                </label>
                <span className="flex items-center gap-1 bg-blue-500 text-white px-2 font-bold">
                  <MdSkipNext className="mt-px" />
                  {skippedRows.length}
                </span>
              </div>
            </h5>
            <div className="grid grid-cols-[9ch_minmax(0,1fr)_minmax(0,1fr)] border border-gray-700 rounded">
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Row
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Name
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Reason
              </div>
              {skippedRows
                .filter(
                  (row) =>
                    showSkipped || row.reason !== "Part column was empty",
                )
                .map((mod) => (
                  <>
                    <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                      Row {mod.row}
                    </div>
                    <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                      <span>{mod.name}</span>
                      <Tooltip.Trigger
                        handle={errorHandle}
                        aria-label="There was an error and this part will not be added to PAPER."
                      >
                        <MdDangerous className="text-red-500 text-lg" />
                      </Tooltip.Trigger>
                    </div>
                    <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                      {firstCaps(mod.reason)}
                    </div>
                  </>
                ))}
            </div>

            <Separator
              orientation="horizontal"
              className="mt-2 h-px bg-gray-800"
            />
            <button
              type="button"
              onClick={() => {
                setBlessing(true);
                setTab(2);
              }}
              className="w-fit font-bold ms-auto inline-flex items-center gap-1 text-white p-2 px-3 rounded bg-blue-500 cursor-pointer hover:bg-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MdSaveAs className="mt-px size-5" />
              Confirm & Write
            </button>
          </div>
        </div>
      </div>
      <TooltipPopover
        handle={qtyWarnHandle}
        content={
          "Not all quantity columns had a valid value, infered a value of 0 for those that were not numbers"
        }
      />
      <TooltipPopover
        handle={readyWarnHandle}
        content={
          "This part was marked as ingested but is also marked as not ready for PAPER. It will be searched for, and if it is not found, will NOT be added to PAPER."
        }
      />
      <TooltipPopover
        handle={errorHandle}
        content={
          "This part had an error while parsing, it will NOT be added to PAPER."
        }
      />
      <TooltipPopover
        handle={okHandle}
        content={"This part has no issues that need addressing"}
      />
      <TooltipPopover
        handle={ignoredNotReadyHandle}
        content={"This part is being ignored because it is not marked as ready"}
      />
      <TooltipPopover
        handle={ignoredPartIDHandle}
        content={
          "This part is being ignored because its part prefix is not assigned to any of the subteams that you administer, talk to the coordinator for that subteam so they can submit this part"
        }
      />
    </Tooltip.Provider>
  );
}
