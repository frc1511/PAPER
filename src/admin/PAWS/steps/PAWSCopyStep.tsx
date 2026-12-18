import LocaleTime from "../../../lib/localeTime";
import { PAWSExcelGenerator } from "../../../lib/PAWS/PAWSExcelInterpreter";
import type { PAWSFinalData, PAWSRawTableData } from "../../../lib/PAWS/types";

export default function PAWSCopyStep({
  finalData,
  rawTableData,
}: {
  finalData: PAWSFinalData[];
  rawTableData: PAWSRawTableData | null;
}) {
  return (
    <div className="flex gap-3 h-full">
      <div className="overflow-y-auto w-full">
        <div className="flex flex-col gap-3 p-4 h-full w-full">
          <h4 className="text-2xl font-bold">Step #4</h4>
          <label htmlFor="PAWScopy">
            Paste this back into parts and assembalies
          </label>
          <div className="flex-1 flex gap-3 w-full">
            <div className="flex-1 flex flex-col gap-3">
              <textarea
                id="PAWScopy"
                className="h-full w-full border px-2 py-1 \
                            text-left text-sm font-normal text-white any-pointer-coarse:text-base \
                            border-gray-800 bg-gray-900 \
                            focus:z-1 focus:outline-none focus:border-blue-500 focus:bg-blue-500/30 resize-none rounded"
                value={PAWSExcelGenerator(rawTableData, finalData)}
                readOnly
              />
            </div>
            <div className="flex-1">
              <h6 className="text-xl font-bold">How to Paste</h6>
            </div>
          </div>
          <div className="flex-1 flex flex-col gap-3 overflow-y-auto border-t border-t-gray-800">
            <h5 className="text-lg font-semibold flex justify-between mt-3">
              Receipt
            </h5>
            <div className="grid grid-cols-[9ch_9ch_minmax(0,1fr)_12ch_9ch_minmax(0,1fr)] border border-gray-700 rounded">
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
                Quantity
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
