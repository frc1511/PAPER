import {
  doc,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from "firebase/firestore";
import { db } from "./firebase";

export type TaskData = {
  status: number;
  name: string;
  subteam: number;
  priority: number;
  pid: number;
  quantity: number;
  due: Timestamp;
  owner: number;
  machine: number;
  lastUpdated: Timestamp;
};

export default async function sendTask(data: Omit<TaskData, "lastUpdated">) {
  if (!db) throw ReferenceError("Firebase DB is undefined");

  await setDoc(doc(db, "parts", data.pid.toString()), {
    ...data,
    lastUpdated: serverTimestamp(),
  });
}
