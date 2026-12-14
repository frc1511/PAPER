import type { DocumentData } from "firebase/firestore";
import {
  type Task,
  TaskPriority,
  TaskStatus,
  type UnresolvedTask,
} from "../../lib/networking/types";
import { USD } from "../unifiedStaticData";
import { crackPartPrefix, pseudoEnumName } from "../util";

export function convertFromDoc(doc: DocumentData, id: string): UnresolvedTask {
  return {
    status: doc.status as TaskStatus,
    name: doc.name as string,
    subteam: doc.subteam as number,
    priority: doc.priority as TaskPriority,
    part: doc.pid as number,
    qty: doc.quantity as number,
    due: doc.due.toDate() as Date,
    machine: doc.machine as number,
    id: id,
    lastUpdated: doc.lastUpdated.toDate() as Date,
    owner: (doc.owner as number) ?? -1,
  };
}

export function resolveTask(task: UnresolvedTask): Task {
  return {
    raw: task,
    status: pseudoEnumName(task.status, TaskStatus) ?? "Unknown",
    name: task.name ?? "null",
    subteam: USD.subteamMapping[task.subteam] ?? "Not Configured",
    priority: pseudoEnumName(task.priority, TaskPriority) ?? "Unknown",
    pid: `${USD.subteamPrefixes[crackPartPrefix(task.part)[0]] ?? "XX"}-${crackPartPrefix(task.part)[1].toString().padStart(3, "0")}`,
    qty: task.qty ?? -1,
    due: task.due,
    machine: USD.machineMapping[task.machine] ?? "Not Configured",
    id: task.id,
    owner:
      USD.SINNCT[task.owner] ??
      (task.owner === -1 ? "Unassigned" : `SID ${task.owner.toString()}`),
  };
}
