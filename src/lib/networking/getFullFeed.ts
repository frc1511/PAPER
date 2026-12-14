import {
  type CollectionReference,
  getDocsFromCache,
  query,
} from "firebase/firestore";
import { convertFromDoc, resolveTask } from "./convertDoc";

export default async function GetCachedFeed(collection: CollectionReference) {
  console.log(`Full Feed local request for collection: ${collection.path}`);
  const query_ = query(collection);
  const docs = await getDocsFromCache(query_);

  if (docs.empty) {
    console.log("No docs for collection:", collection.path);
    return [];
  }

  return docs.docs.map((doc) => {
    if (!doc.exists()) {
      console.log("A doc didn't exist? When doing a full feed refresh");
      return null;
    }
    return resolveTask(convertFromDoc(doc.data(), doc.id));
  });
}
