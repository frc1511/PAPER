import { Separator } from "@base-ui/react";
import type { PAWSModification } from "../../../lib/PAWSExcelInterpreter";
import { USD } from "../../../lib/unifiedStaticData";
import { MdWarning } from "react-icons/md";

export default function PAWSCheckStep({
  modifications,
}: {
  modifications: PAWSModification[];
}) {
  return (
    <div className="flex gap-3 h-full w-full">
      <div className="overflow-y-scroll w-full">
        <div className="flex flex-col gap-3">
          <h4 className="text-2xl font-bold">Step #2</h4>
          <p>Check the data</p>
          <Separator
            orientation="horizontal"
            className="mt-2 h-px bg-gray-800"
          />
          <h5 className="text-lg font-semibold">Adding the following parts</h5>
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
            {modifications
              .filter((mod) => mod.type === "new")
              .map((mod) => (
                <>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.pid}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.name}
                  </div>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.qty}
                    {mod.qtyWarning && (
                      <MdWarning className="text-yellow-500 text-lg" />
                    )}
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
          <h5 className="text-lg font-semibold">
            Checking up on the following parts
          </h5>
          <div className="grid grid-cols-1 border border-gray-700 rounded">
            {modifications
              .filter((mod) => mod.type === "old")
              .map((mod) => (
                <>
                  <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                    {mod.pid}
                  </div>
                </>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
