import {
  doc,
  type FirestoreError,
  getDocFromCache,
  getDocFromServer,
} from "firebase/firestore";
import { db } from "./firebase";

export type UserData = {
  allowedDevices: string[];
};

export type UserDataWithCacheStatus = UserData & {
  cachePersistenceAccessible: boolean;
};

export async function getUserData(
  userId: string,
  forceRefresh: boolean = false,
): Promise<UserDataWithCacheStatus | undefined> {
  if (!db) throw ReferenceError("Firebase DB is undefined");

  const userDocQuery = doc(db, `/users/${userId}`);
  let cachePersistenceAccessible = true; // We care because the live panel page doesn't work if cache is missed / it uses too many resources to not cache the data
  if (!forceRefresh) {
    try {
      const userData = await getDocFromCache(userDocQuery);
      if (userData.exists())
        return {
          ...(userData.data() as UserData),
          cachePersistenceAccessible: true,
        };
    } catch (e: unknown) {
      if (
        (e as FirestoreError).code === "failed-precondition" ||
        (e as FirestoreError).code === "unavailable"
      ) {
        cachePersistenceAccessible = false;
        console.log("=== CACHE TO MISS ===");
      }
    }
  }

  const userData = await getDocFromServer(userDocQuery);
  if (userData.data()) {
    return {
      ...(userData.data() as UserData),
      cachePersistenceAccessible: cachePersistenceAccessible,
    };
  }
}
