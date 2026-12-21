import { useRef, useState } from "react";
import LocaleTime from "../../../lib/localeTime";
import { PAWSExcelGenerator } from "../../../lib/PAWS/PAWSExcelGenerator";
import type { PAWSFinalData, PAWSRawTableData } from "../../../lib/PAWS/types";

export default function PAWSCopyStep({
  finalData,
  rawTableData,
}: {
  finalData: PAWSFinalData[];
  rawTableData: PAWSRawTableData | null;
}) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [didCopy, setDidCopy] = useState(false);

  return (
    <div className="flex gap-3 h-full">
      <div className="overflow-y-auto w-full">
        <div className="flex flex-col gap-3 p-4 h-full w-full">
          <h4 className="text-2xl font-bold">Step #4</h4>
          <label htmlFor="PAWScopy">
            Paste this back into parts and assembalies
          </label>
          <div className="flex-1 flex gap-3 w-full">
            <div className="flex-1 flex flex-col gap-3 relative">
              <textarea
                id="PAWScopy"
                className="h-full w-full border px-2 py-1 \
                            text-left text-sm font-normal text-white any-pointer-coarse:text-base \
                            border-gray-800 bg-gray-900 \
                            focus:z-1 focus:outline-none focus:border-blue-500 focus:bg-blue-500/30 resize-none rounded"
                value={PAWSExcelGenerator(rawTableData, finalData)}
                onClick={(e) => {
                  e.currentTarget.select();
                  navigator.clipboard.writeText(e.currentTarget.textContent);
                  setDidCopy(true);
                }}
                ref={textareaRef}
                readOnly
              />
              <button
                type="button"
                onClick={() => {
                  if (!textareaRef.current) return;
                  textareaRef.current.select();
                  navigator.clipboard.writeText(
                    textareaRef.current.textContent,
                  );
                  setDidCopy(true);
                }}
                className="absolute bottom-2 right-2 bg-gray-800 py-1 px-2 rounded z-10"
              >
                {didCopy ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="flex-1">
              <h6 className="text-xl font-bold">How to Paste</h6>
              <p>
                In the excel sheet, a few columns were reserved for PAPER. They
                should be marked as [AUTOMATIC]. Select the columns starting
                from the first column marked as [AUTOMATIC] until the last one
                marked [AUTOMATIC], including all columns in-between regardless
                if thery are marked as [AUTOMATIC] or not. Make sure to select
                the ENTIRE column: depress the left mouse button over the first
                column letter that has the header cell with [AUTOMATIC] in it
                and slide your cursor to the right and release over the last
                column letter with [AUTOMATIC] in its header row.
                <span className="block bg-gray-800 py-1 px-2 w-fit mt-2 rounded">
                  Animation to come soon
                </span>
              </p>
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-3 overflow-y-auto border-t border-t-gray-800">
            <h5 className="text-lg font-semibold flex justify-between mt-3">
              Receipt
            </h5>
            <div className="grid grid-cols-[9ch_9ch_minmax(0,1fr)_12ch_6ch_minmax(0,1fr)] border border-gray-700 rounded">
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
                Action
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Qty
              </div>
              <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                Due
              </div>
              {finalData.map((data) => (
                <>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    Row {data.PAWSData.row}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {data.PAWSData.pid}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {data.part.name}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {data.PAWSData.type === "new" ? "Added" : "Caught Up"}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {data.part.qty}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {LocaleTime(data.part.due)}
                  </div>
                </>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
