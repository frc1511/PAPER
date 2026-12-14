import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "./firebase";
import type { TaskData } from "./sendTask";

export type QuickTaskData = {
  owner?: number;
  status?: number;
  pid: number;
};

export async function quickUpdateTask(data: QuickTaskData) {
  if (!db) throw ReferenceError("Firebase DB is undefined");

  await updateDoc(doc(db, "parts", data.pid.toString()), {
    ...data,
    lastUpdated: serverTimestamp(),
  });
}

export async function fullUpdateTask(data: Omit<TaskData, "lastUpdated">) {
  if (!db) throw ReferenceError("Firebase DB is undefined");

  await updateDoc(doc(db, "parts", data.pid.toString()), {
    ...data,
    lastUpdated: serverTimestamp(),
  });
}
