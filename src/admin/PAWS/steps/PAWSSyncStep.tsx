import { Radio, RadioGroup } from "@base-ui/react";
import {
  collection,
  doc,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from "firebase/firestore";
import { produce } from "immer";
import {
  type Dispatch,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  MdAdd,
  MdCheckCircle,
  MdDangerous,
  MdRefresh,
  MdWarning,
} from "react-icons/md";
import { AuthContext } from "../../../auth/AuthWrapper";
import { resolveTask } from "../../../lib/networking/convertDoc";
import { db } from "../../../lib/networking/firebase";
import GetCachedFeed from "../../../lib/networking/getFullFeed";
import {
  type Task,
  TaskPriority,
  TaskStatus,
} from "../../../lib/networking/types";
import PAWSProduceNewInfo from "../../../lib/PAWS/PAWSProduceNewInfo";
import type {
  PAWSData,
  PAWSFinalData,
  PAWSPart,
  PAWSRawTableData,
} from "../../../lib/PAWS/types";
import { firstCaps } from "../../../lib/util";

type PAWSSyncIssue = {
  pawsPart: PAWSPart;
} & (
  | {
      type: "alreadyExists"; // New part already exists in PAPER
      part: Task;
      solution: "overwrite" | "makeCheckup" | "dropMod";
    }
  | {
      type: "noTarget"; // Checkup part doesn't exist in PAPER
      solution: "create" | "dropMod";
    }
);

function ResolutionButton({
  idBase,
  value,
  name,
}: {
  idBase: string;
  value: string;
  name: React.ReactNode;
}) {
  const id = `${idBase}${value}`;
  return (
    <label
      className="flex-auto flex items-center justify-center gap-2 text-sm font-normal text-white relative z-1 w-full text-nowrap"
      htmlFor={id}
    >
      <Radio.Root
        value={value}
        className="absolute left-0 flex h-full w-full z-1 items-center justify-start border rounded p-0 \
        border-gray-800 bg-gray-900 \
        focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        id={id}
        nativeButton
        render={<button type="button" />}
      >
        <Radio.Indicator
          className="flex items-center justify-center h-full rounded \
          data-unchecked:hidden bg-blue-500 data-starting-style:w-0 data-ending-style:w-0 data-checked:w-full transition-[width]"
        />
      </Radio.Root>
      <span className="z-2 px-3 py-1.5">{name}</span>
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
      className="border border-gray-700 px-2 py-1 flex items-center gap-3 justify-stretch overflow-auto"
      value={issue?.solution}
      onValueChange={(value) => {
        setIssues(
          produce((draft) => {
            const issueIndex = draft.findIndex(
              (someIssue) =>
                someIssue.pawsPart.pidRaw === issue.pawsPart.pidRaw,
            );
            if (issueIndex === -1) {
              console.warn("Failed to update PAWS Sync Issue Resolution");
              return;
            }
            draft[issueIndex].solution = value;
          }),
        );
      }}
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
            name={"Cancel Add"}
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
            name={"Cancel Checkup"}
          />
        </>
      )}
    </RadioGroup>
  );
}

export default function PAWSSyncStep({
  modifications,
  rawTableData,
  blessed,
  setTab,
  setFinalData,
}: {
  modifications: PAWSData[];
  rawTableData: PAWSRawTableData | null;
  blessed: boolean;
  setTab: Dispatch<React.SetStateAction<number>>;
  setFinalData: Dispatch<React.SetStateAction<PAWSFinalData[] | null>>;
}) {
  const auth = useContext(AuthContext);
  const syncMutexHeld = useRef<boolean>(false);
  const [successful, setSuccess] = useState<boolean | null>(null);
  const [issues, setIssues] = useState<PAWSSyncIssue[]>([]);
  const [issuePromiseResolve, setIssuePromiseResolve] = useState<
    ((v: unknown) => void) | null
  >(null);
  const [networkFail, setNetworkFail] = useState<string | null>(null);

  const sync = useMemo(
    () => async (partData: PAWSPart[]) => {
      setSuccess(null);
      setIssues([]);
      setIssuePromiseResolve(null);
      setNetworkFail(null);
      if (partData.length <= 0) {
        setSuccess(true);
        return;
      }
      const pause = (t: number) => new Promise((r) => setTimeout(r, t));
      await pause(2000);

      const allParts = (await GetCachedFeed(collection(db!, "/parts"))).filter(
        (v) => !!v,
      );
      // TODO: Ensure parts are from the assigned subteam for the coordinator

      let doesHaveIssuesToResolve = false;

      partData.forEach((thisPartData) => {
        const part = allParts.find(
          (part) => thisPartData.pidRaw === part.raw.part,
        );

        if (!part) {
          if (thisPartData.type === "old") {
            if (!thisPartData.ingestWarning) {
              // Warn is true if it is not ready for PAPER, the only correct action is to drop the change
              setIssues(
                produce((draft) => {
                  draft.push({
                    pawsPart: thisPartData,
                    type: "noTarget",
                    solution: "create",
                  });
                }),
              );
              doesHaveIssuesToResolve = true;
            }
            return;
          }
          // TODO handle case where IdB is locked and updates can't happen (kinda random)
        } else {
          if (thisPartData.type === "new") {
            // Part exists and its supposed to not
            setIssues(
              produce((draft) => {
                draft.push({
                  pawsPart: thisPartData,
                  type: "alreadyExists",
                  part: part,
                  solution: "makeCheckup",
                });
              }),
            );
            doesHaveIssuesToResolve = true;
            return;
          }
        }
      });

      let issues: PAWSSyncIssue[] = []; // Updated issues, will be stale if just the state is used
      if (doesHaveIssuesToResolve) {
        issues = await new Promise<PAWSSyncIssue[]>((resolve) => {
          setIssuePromiseResolve(() => resolve);
        });
      }
      setIssuePromiseResolve(null);
      console.log("Issues solved");

      let partDataForRemote = structuredClone(partData);

      issues.forEach((issue) => {
        const partDataIndex = partDataForRemote.findIndex(
          (part) => part.pidRaw === issue.pawsPart.pidRaw,
        );
        if (partDataIndex === -1) {
          console.error(
            "An PAWS issue had a partId that did not map back to a partData",
          );
          return;
        }

        switch (issue.solution) {
          case "makeCheckup":
            partDataForRemote[partDataIndex].type = "old";
            return;
          case "overwrite":
            return; // Overwrite is for parts that are supposed to be new but arent, we are saying that it can continue to setDoc
          case "create":
            try {
              if (!rawTableData)
                throw new Error(
                  "There was no table data avilable to interprete. This is an interal error, PLEASE REPORT it to the PAPER manager.",
                );
              const rowIndex = issue.pawsPart.row - 1;
              const data = PAWSProduceNewInfo(
                rawTableData.allData[rowIndex],
                rowIndex,
                issue.pawsPart.pid,
                issue.pawsPart.pidRaw,
                rawTableData.headerIndexTable.nameHeaderIndex,
                rawTableData.headerIndexTable.processHeaderIndex,
                rawTableData.headerIndexTable.robotQtyHeaderIndex,
                rawTableData.headerIndexTable.spareQtyHeaderIndex,
              );

              if (!data.success) {
                throw new Error(firstCaps(data.reason));
              }
              if (data.type !== "new") {
                throw new Error(
                  "Non new part on PAWS creation; This is an interal error, PLEASE REPORT it to the PAPER manager.",
                );
              }
              partDataForRemote.push({
                success: true,
                pidRaw: issue.pawsPart.pidRaw,
                pid: issue.pawsPart.pid,
                name: issue.pawsPart.name,
                row: issue.pawsPart.row,
                machine: data.machine,
                qty: data.qty,
                qtyWarning: data.qtyWarning,
                type: "new",
              });
            } catch (e: unknown) {
              if (e instanceof Error) {
                alert(
                  `Error occured for ${issue.pawsPart.pid}: [${e.name}] ${e.message}`,
                );
                return;
              }
            } finally {
              partDataForRemote.splice(partDataIndex, 1);
            }
            return;
          case "dropMod":
            partDataForRemote.splice(partDataIndex, 1);
            return;
        }
      });

      const dataExport: PAWSFinalData[] = [];

      // Run Checkups
      partDataForRemote.forEach((PAWSpart, _index) => {
        if (PAWSpart.type === "old") {
          if (!PAWSpart.ingestWarning) {
            const part = allParts.find(
              (part) => PAWSpart.pidRaw === part.raw.part,
            );

            if (!part) {
              alert(
                `Checkup for ${PAWSpart.pid} failed, does not exist. This somehow bypassed the issue checker, please report this incident.`,
              );
              return;
            }

            dataExport.push({
              part: part,
              PAWSData: PAWSpart,
            });
          }
        }
      });
      partDataForRemote = partDataForRemote.filter(
        (data) => data.type === "new",
      );
      console.log("Checkups done");
      console.log(partDataForRemote);

      // Convert docs
      const newDocs = partDataForRemote.map((PAWSpart: PAWSData) => {
        if (PAWSpart.type !== "new") throw Error(); // Will never happen just for type check, TODO: make better with type gate at filter above

        const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // TODO: Make time adjustable (currently +1wk)

        const newDoc = {
          status: TaskStatus.NotStarted,
          name: PAWSpart.name.trim(),
          subteam: ((auth.claims?.subteams as number[]) ?? [0])[0], // TODO: Make set based off subteam assigned
          priority: TaskPriority.Low,
          pid: PAWSpart.pidRaw,
          quantity: PAWSpart.qty,
          due: Timestamp.fromDate(dueDate),
          machine: PAWSpart.machine,
          owner: -1,
          lastUpdated: serverTimestamp(),
        };

        dataExport.push({
          part: resolveTask({
            status: newDoc.status,
            name: newDoc.name,
            subteam: newDoc.subteam,
            priority: newDoc.priority,
            part: newDoc.pid,
            qty: newDoc.quantity,
            due: dueDate,
            owner: newDoc.owner,
            machine: newDoc.machine,
            id: "",
            lastUpdated: new Date(),
          }),
          PAWSData: PAWSpart,
        });
        return newDoc;
      });

      // Create Transaction
      const transaction = writeBatch(db!);
      newDocs.forEach((newDoc) => {
        transaction.set(doc(db!, "parts", newDoc.pid.toString()), newDoc);
      });

      try {
        await transaction.commit();
      } catch (e: unknown) {
        await pause(1000);
        if (e instanceof Error) setNetworkFail(`[${e.name}] ${e.message}`);
        else setNetworkFail(`Unknown Error: ${e}`);
        setSuccess(false);
        return;
      }
      await pause(1000);
      setSuccess(true);
      setFinalData(dataExport);

      await pause(1000);
      setTab(3);
    },
    [setTab, setFinalData, rawTableData, auth.claims?.subteams],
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
            {successful !== null ? (
              successful ? (
                <div>
                  <h5 className="text-5xl flex items-center gap-3">
                    <MdCheckCircle className="text-green-500 mt-1" />
                    Synced
                  </h5>
                </div>
              ) : (
                <div>
                  <h5 className="text-5xl flex items-center gap-3">
                    <MdDangerous className="text-red-500 mt-1" />
                    Failure
                  </h5>
                  <p>{networkFail}</p>
                </div>
              )
            ) : (
              <div className="flex flex-col gap-6">
                {issuePromiseResolve ? (
                  <>
                    <h5 className="text-5xl flex items-center">
                      <MdWarning className="text-yellow-500 mt-1" />
                      Worker Found Issues
                    </h5>
                    <div className="grid grid-cols-[9ch_9ch_minmax(100px,auto)_minmax(100px,max-content)_minmax(200px,min-content)] border border-gray-700 rounded">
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
                          <div className="border border-gray-700 px-2 py-1 flex items-center justify-between gap-3">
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
                    <button
                      type="button"
                      onClick={() => {
                        issuePromiseResolve(issues);
                      }}
                      className="w-fit font-bold ms-auto inline-flex items-center gap-1 text-white p-2 px-3 rounded bg-blue-500 cursor-pointer hover:bg-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <MdCheckCircle className="mt-px size-5" />
                      Apply Solutions
                    </button>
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
