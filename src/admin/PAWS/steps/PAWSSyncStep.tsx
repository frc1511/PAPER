import { Radio, RadioGroup } from "@base-ui/react";
import { collection } from "firebase/firestore";
import { produce } from "immer";
import { type Dispatch, useEffect, useMemo, useRef, useState } from "react";
import { MdAdd, MdCheckCircle, MdRefresh, MdWarning } from "react-icons/md";
import { db } from "../../../lib/networking/firebase";
import GetCachedFeed from "../../../lib/networking/getFullFeed";
import type { Task } from "../../../lib/networking/types";
import type { PAWSData, PAWSPart } from "../../../lib/PAWS/types";

type PAWSSyncIssue = {
  pawsPart: PAWSPart;
} & (
  | {
      type: "alreadyExists"; // New part already exists in PAPER
      part: Task;
      solution?: "overwrite" | "makeCheckup" | "dropMod";
    }
  | {
      type: "noTarget"; // Checkup part doesn't exist in PAPER
      solution?: "create" | "dropMod";
    }
);

function ResolutionButton({
  idBase,
  value,
  name,
}: {
  idBase: string;
  value: string;
  name: string;
}) {
  const id = `${idBase}${value}`;
  return (
    <label
      className="flex items-center gap-2 text-sm font-normal text-neutral-950 dark:text-white"
      htmlFor={id}
    >
      <Radio.Root
        value={value}
        className="flex size-4 shrink-0 items-center justify-center border rounded-full p-0 border-neutral-950 bg-white text-white dark:border-white dark:bg-neutral-950 dark:text-neutral-950 data-checked:bg-neutral-950 data-checked:text-white dark:data-checked:bg-white dark:data-checked:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-950 dark:focus-visible:outline-white"
        id={id}
        nativeButton
        render={<button type="button" />}
      >
        <Radio.Indicator className="flex items-center justify-center data-unchecked:hidden before:size-2 before:rounded-full before:bg-current" />
      </Radio.Root>
      {name}
    </label>
  );
}

function ResolutionButtons({
  issue,
  setIssues,
}: {
  issue: PAWSSyncIssue;
  setIssues: Dispatch<React.SetStateAction<PAWSSyncIssue[]>>;
}) {
  const idBase = `PAWSSyncIssue${issue?.type}${issue?.pawsPart.pidRaw}`;

  return (
    <RadioGroup
      className="border border-gray-700 px-2 py-1 flex items-center justify-between"
      value={issue?.solution}
    >
      {issue.type === "alreadyExists" ? (
        <>
          <ResolutionButton
            idBase={idBase}
            value={"overwrite"}
            name={"Overwrite"}
          />
          <ResolutionButton
            idBase={idBase}
            value={"makeCheckup"}
            name={"Make Checkup"}
          />
          <ResolutionButton
            idBase={idBase}
            value={"dropMod"}
            name={"Drop Change"}
          />
        </>
      ) : (
        <>
          <ResolutionButton
            idBase={idBase}
            value={"create"}
            name={"Create Part"}
          />
          <ResolutionButton
            idBase={idBase}
            value={"dropMod"}
            name={"Drop Change"}
          />
        </>
      )}
    </RadioGroup>
  );
}

export default function PAWSSyncStep({
  modifications,
  blessed,
  setTab,
}: {
  modifications: PAWSData[];
  blessed: boolean;
  setTab: Dispatch<React.SetStateAction<number>>;
}) {
  const syncMutexHeld = useRef<boolean>(false);
  const [successful, setSuccess] = useState<boolean | null>(null);
  const [issues, setIssues] = useState<PAWSSyncIssue[]>([]);

  const sync = useMemo(
    () => async (partData: PAWSPart[]) => {
      setSuccess(null);
      setIssues([]);
      if (partData.length <= 0) {
        setSuccess(true);
        return;
      }
      await new Promise((r) => setTimeout(r, 2000));

      const allParts = (await GetCachedFeed(collection(db!, "/parts"))).filter(
        (v) => !!v,
      );
      // TODO: Ensure parts are from the assigned subteam for the coordinator

      partData.forEach((thisPartData) => {
        const part = allParts.find(
          (part) => thisPartData.pidRaw === part.raw.part,
        );

        if (!part) {
          if (thisPartData.type === "old") {
            setIssues(
              produce((draft) => {
                draft.push({
                  pawsPart: thisPartData,
                  type: "noTarget",
                });
              }),
            );
            return;
          }
          // Part doesn't exist so we can add now
          // TODO
          // TODO handle case where IdB is locked and updates can't happen (kinda randomm)
        } else {
          if (thisPartData.type === "new") {
            // Part exists and its supposed to not
            setIssues(
              produce((draft) => {
                draft.push({
                  pawsPart: thisPartData,
                  type: "alreadyExists",
                  part: part,
                });
              }),
            );
            return;
          }
        }
      });
    },
    [],
  );

  useEffect(() => {
    if (!blessed || !modifications) return;

    if (syncMutexHeld.current) return;
    syncMutexHeld.current = true;

    void (async () => {
      try {
        const realModifications = modifications.filter((mod) => mod.success);
        await sync(realModifications);
      } finally {
        syncMutexHeld.current = false;
      }
    })();
  }, [modifications, blessed, sync]);

  return (
    <div className="flex gap-3 h-full">
      <div className="overflow-y-auto w-full">
        <div className="flex flex-col gap-3 p-4 w-full h-full">
          <div className="flex items-center justify-center h-full w-full">
            {successful ? (
              <div>
                <h5 className="text-5xl flex items-center gap-3">
                  <MdCheckCircle className="text-green-500 mt-1" />
                  Synced
                </h5>
              </div>
            ) : (
              <div>
                {issues.length > 0 ? (
                  <>
                    <h5 className="text-5xl flex items-center">
                      <MdWarning className="text-yellow-500 mt-1" />
                      Worker Found Issues
                    </h5>
                    <div className="grid grid-cols-[9ch_9ch_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] border border-gray-700 rounded mt-6">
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
                        Issue
                      </div>
                      <div className="border border-gray-700 px-2 py-1 flex items-center justify-between font-bold bg-gray-800">
                        Solution
                      </div>
                      {issues.map((issue) => (
                        <>
                          <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                            Row {issue.pawsPart.row}
                          </div>
                          <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                            {issue.pawsPart.pid}
                          </div>
                          <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                            {issue.pawsPart.name}
                            {issue.pawsPart.type === "old" ? (
                              <span className="flex items-center gap-1 bg-yellow-500 text-black text-lg px-1 font-bold">
                                <MdRefresh className="mt-px" />
                              </span>
                            ) : (
                              <span className="flex items-center gap-1 bg-green-700 text-white text-lg px-1 font-bold">
                                <MdAdd className="mt-px" />
                              </span>
                            )}
                          </div>
                          <div className="border border-gray-700 px-2 py-1 flex items-center justify-between">
                            {issue.type === "alreadyExists"
                              ? "The part already exists in PAPER but was not marked as such"
                              : "A part marked for a checkup does not exist in PAPER"}
                          </div>
                          <ResolutionButtons
                            issue={issue}
                            setIssues={setIssues}
                          />
                        </>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center gap-3">
                    <svg
                      className="size-12 animate-spin text-blue-500"
                      viewBox="0 0 24 24"
                      fill="none"
                    >
                      <title>Syncing...</title>
                      <circle
                        cx="12"
                        cy="12"
                        r="8"
                        stroke="currentColor"
                        strokeWidth="4"
                        className="opacity-20"
                      />
                      <path
                        fill="currentColor"
                        d="M22 12a10 10 0 00-10-10v4a6 6 0 016 6h4z"
                      />
                    </svg>
                    <h5 className="text-5xl flex items-center">Syncing...</h5>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
