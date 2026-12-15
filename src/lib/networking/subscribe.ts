// AND DON'T FORGET TO **SMASH** THAT LIKE BUTTON!!!!!

import type { FirebaseError } from "firebase/app";
import type { Unsubscribe } from "firebase/database";
import { onSnapshot, type Query } from "firebase/firestore";
import type { Task } from "../networking/types";
import { convertFromDoc, resolveTask } from "./convertDoc";

export default function subscribe(
  query: Query,
  addNewTask: (newTask: Task, del: boolean) => void,
  onErr?: (e: FirebaseError) => void,
): Unsubscribe {
  return onSnapshot(
    query,
    (docs) => {
      docs.docChanges().forEach((doc) => {
        if (doc.type === "added" || doc.type === "modified") {
          if (doc.doc.data().deleted) {
            addNewTask({ id: doc.doc.id } as Task, true);
            return;
          }
          addNewTask(
            resolveTask(convertFromDoc(doc.doc.data(), doc.doc.id)),
            false,
          );
        } else if (doc.type === "removed") {
          console.warn(
            "Document removed using old method. This has been replaced by a safter method. Please find the afflicted client and update.",
          );
          addNewTask({ id: doc.doc.id } as Task, true);
        }
      });
    },
    onErr,
  );
}
