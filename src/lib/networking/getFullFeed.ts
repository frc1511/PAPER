import { getDocsFromCache, type Query, query } from "firebase/firestore";
import { convertFromDoc, resolveTask } from "./convertDoc";

export default async function GetCachedFeed(collection: Query) {
  console.log(`Full Feed local request for a collection`);
  const query_ = query(collection);
  const docs = await getDocsFromCache(query_);

  if (docs.empty) {
    console.log("No docs for a collection");
    return [];
  }

  return docs.docs.map((doc) => {
    if (!doc.exists() || doc.data().deleted) {
      console.log("A doc didn't exist? When doing a full feed refresh");
      return null;
    }
    return resolveTask(convertFromDoc(doc.data(), doc.id));
  });
}
