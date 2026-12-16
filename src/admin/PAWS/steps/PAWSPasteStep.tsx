import { type Dispatch, useState } from "react";
import {
  PAWSExcelInterpret,
  type PAWSModification,
} from "../../../lib/PAWSExcelInterpreter";

export default function PAWSPasteStep({
  setModifications,
}: {
  setModifications: Dispatch<React.SetStateAction<PAWSModification[] | null>>;
}) {
  const [err, setErr] = useState<Error>();
  return (
    <div className="flex gap-3 h-full">
      <div className="overflow-y-scroll">
        <div className="flex flex-col gap-3">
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
                const mods = PAWSExcelInterpret(e.target.value);
                setErr(undefined);
                setModifications(mods);
              } catch (e: unknown) {
                if (e instanceof Error) setErr(e);
              }
            }}
          />
          <p>
            Get this by clicking the arrow in the top right to copy the whole
            sheet
          </p>
          {err && (
            <p>
              [{err.name}] {err.message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
