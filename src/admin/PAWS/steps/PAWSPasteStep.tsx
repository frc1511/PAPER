import { type Dispatch, useState } from "react";
import { PAWSExcelInterpret } from "../../../lib/PAWS/PAWSExcelInterpreter";
import type { PAWSData, PAWSRawTableData } from "../../../lib/PAWS/types";

export default function PAWSPasteStep({
  setModifications,
  setTab,
  setRawTableData,
}: {
  setModifications: Dispatch<React.SetStateAction<PAWSData[] | null>>;
  setTab: Dispatch<React.SetStateAction<number>>;
  setRawTableData: Dispatch<React.SetStateAction<PAWSRawTableData | null>>;
}) {
  const [err, setErr] = useState<Error>();
  return (
    <div className="flex gap-3 h-full">
      <div className="overflow-y-auto">
        <div className="flex flex-col gap-3 p-4">
          <h4 className="text-2xl font-bold">Step #1</h4>
          <label htmlFor="PAWSpaste">Paste the parts and assembalies log</label>
          <textarea
            id="PAWSpaste"
            className="h-full w-full border px-2 py-1 \
               text-left text-sm font-normal text-white any-pointer-coarse:text-base \
               border-gray-800 bg-gray-900 \
               focus:z-1 focus:outline-none focus:border-blue-500 focus:bg-blue-500/30"
            onChange={(e) => {
              try {
                setModifications(null);
                const { data, rawTableData } = PAWSExcelInterpret(
                  e.target.value,
                );
                setErr(undefined);
                setModifications(data);
                setRawTableData(rawTableData);
                setTab(1);
              } catch (e: unknown) {
                if (e instanceof Error) setErr(e);
              }
            }}
          />
          <p className="text-gray-500 text-xs">
            Get this by clicking the arrow in the top right to copy the whole
            sheet
          </p>
          {err && (
            <p className="text-red-500 font-bold">
              [{err.name}] {err.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
