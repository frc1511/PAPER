import { type Dispatch, useCallback, useContext, useState } from "react";
import { AuthContext } from "../../../auth/AuthWrapper";
import { PAWSExcelInterpret } from "../../../lib/PAWS/PAWSExcelInterpreter";
import type { PAWSData, PAWSRawTableData } from "../../../lib/PAWS/types";
import { USD } from "../../../lib/unifiedStaticData";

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
  const auth = useContext(AuthContext);

  const interpret = useCallback(
    (text: string) => {
      setModifications(null);
      let allowedPrefixes = USD.subteamPrefixSubordinates
        .map((subteams, index) => {
          if (
            subteams.find((subteam) =>
              ((auth.claims?.subteams as number[]) ?? []).includes(subteam),
            )
          ) {
            return index;
          }
          return null;
        })
        .filter((prefix) => prefix !== null);

      if (auth.claims?.feedAllow)
        allowedPrefixes = USD.subteamPrefixes.map((_, i) => i);

      const { data, rawTableData } = PAWSExcelInterpret(text, allowedPrefixes);
      setErr(undefined);
      setModifications(data);
      setRawTableData(rawTableData);
      setTab(1);
    },
    [
      setModifications,
      setRawTableData,
      setTab,
      auth.claims?.feedAllow,
      auth.claims?.subteams,
    ],
  );

  return (
    <div className="flex gap-3 h-full">
      <div className="overflow-y-auto h-full w-full">
        <div className="flex flex-col gap-3 p-4 h-full w-full">
          <h4 className="text-2xl font-bold">Step #1</h4>
          <label htmlFor="PAWSpaste">Paste the parts and assembalies log</label>
          <textarea
            id="PAWSpaste"
            className="h-full w-full border px-2 py-1 \
               text-left text-sm font-normal text-white any-pointer-coarse:text-base \
               border-gray-800 bg-gray-900 \
               focus:z-1 focus:outline-none focus:border-blue-500 focus:bg-blue-500/30 resize-none"
            onClick={() => {
              navigator.clipboard
                .readText()
                .then(interpret)
                .catch((e) => {
                  if (e instanceof Error && e.name !== "NotAllowedError")
                    // NotAllowedError has to do with a clipboard API failure, setting it in red text below the box create the interpretation that there is a problem with the excel data when there might not be
                    setErr(e);
                });
            }}
            onChange={(e) => {
              try {
                interpret(e.target.value);
              } catch (e: unknown) {
                if (e instanceof Error) setErr(e);
              }
            }}
          />
          <p className="text-gray-500 text-xs">
            How to copy properly: Right click the arrow in the top right of your
            excel sheet and press copy (or use the copy shortcut after
            selection). Then in PAWS, click the box above and press the paste
            button presented by your browser (it might paste automatically), you
            can also press the shortcut to paste as well. The PAWS will detect
            your paste and advance you to the next page automatically. It is{" "}
            <strong className="text-gray-300">
              critical you copy the entire sheet
            </strong>{" "}
            because there is data outside of the regular columns that PAWS looks
            for and will error because of if absent.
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
