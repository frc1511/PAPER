import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "./firebase";

export default async function deleteTask(pid: number) {
  if (!db) throw ReferenceError("Firebase DB is undefined");

  await setDoc(doc(db, "parts", pid.toString()), {
    deleted: true,
    lastUpdated: serverTimestamp(),
  });
}
