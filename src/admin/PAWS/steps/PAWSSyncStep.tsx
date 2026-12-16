//@ts-nocheck
import { collection } from "firebase/firestore";
import { type Dispatch, useEffect, useMemo, useState } from "react";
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
    }
  | {
      type: "noTarget"; // Checkup part doesn't exist in PAPER
    }
);

export default function PAWSSyncStep({
  modifications,
  blessed,
  setTab,
}: {
  modifications: PAWSData[];
  blessed: boolean;
  setTab: Dispatch<React.SetStateAction<number>>;
}) {
  const [processing, _setProcessing] = useState<boolean>(false);
  const [_successful, setSuccess] = useState<boolean | null>(null);
  const [_issues, setIssues] = useState<PAWSSyncIssue[]>([]);

  const sync = useMemo(
    () => async (partData: PAWSPart[]) => {
      setSuccess(null);
      setIssues([]);
      if (partData.length <= 0) {
        setSuccess(true);
        return;
      }

      const _allParts = (await GetCachedFeed(collection(db!, "/parts"))).filter(
        (v) => !!v,
      );
      // TODO: Ensure parts are from the assigned subteam for the coordinator

      // partData.forEach((thisPartData) => {
      //   const part = allParts.find((part) => thisPartData.pidRaw === part.raw.part);

      //   if (!part) {
      //     if (thisPartData.type === "old") {

      //     }
      //   }
      // })

      setSuccess(true);
    },
    [],
  );

  useEffect(() => {
    if (processing) return;
    if (!blessed || !modifications) return;

    const realModifications = modifications.filter((mod) => mod.success);
    sync(realModifications);
  }, [processing, modifications, blessed, sync]);

  return (
    <div className="flex gap-3 h-full">
      <div className="overflow-y-auto">
        <div className="flex flex-col gap-3 p-4">
          <h4 className="text-2xl font-bold">Step #3</h4>
          <p>Sync the data</p>
        </div>
      </div>
    </div>
  );
}
