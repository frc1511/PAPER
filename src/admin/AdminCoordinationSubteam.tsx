import { collection, query, where } from "firebase/firestore";
import { useContext, useEffect } from "react";
import { useNavigate, useParams } from "react-router";
import { AuthContext } from "../auth/AuthWrapper";
import { ASTFilterSolvesTrue } from "../lib/AST/AST";
import { condition } from "../lib/AST/filterSpecBuilder";
import PAPERContext from "../lib/AST/PAPERcontext";
import { FeedManager } from "../lib/feedManager";
import { db } from "../lib/networking/firebase";
import { USD } from "../lib/unifiedStaticData";
import { subteamStringIndexDoesntExist } from "../lib/util";
import AdminCoordinationFeed from "./AdminCoordinationFeed";

export default function AdminCoordinationSubteam() {
  const { subteamIdStr } = useParams();
  const auth = useContext(AuthContext);
  const feedManager = useContext(FeedManager);
  const navigate = useNavigate();

  let shouldFail = false;

  if (subteamStringIndexDoesntExist(subteamIdStr)) {
    shouldFail = true;
  }

  useEffect(() => {
    if (shouldFail) {
      navigate("/admin/Coordination");
    } else {
      if (!auth.claims || !db || !auth.claims?.subteams) return;

      (async () => {
        feedManager.acquireFeed({
          feedID: "subteamParts",
          name: "subteamParts",
          hookFeed: false,
          collectionRef: query(
            collection(db, "/parts"),
            where("subteam", "in", auth.claims?.subteams),
          ),
          position: {},
        });
      })();
    }
  }, [navigate, shouldFail, auth.claims, feedManager.acquireFeed]);

  if (shouldFail) return;

  const subteamId = Number(subteamIdStr);

  return (
    <div className="p-5 overflow-y-scroll h-full pb-32 flex flex-col">
      <h1 className="text-3xl font-bold">
        {USD.subteamMapping[subteamId]} Subteam
      </h1>
      <p className="text-gray-500 mb-5">
        Coordinate part production for the team from here. You'll be able to see
        and manage parts for your respective subteam.
      </p>
      <AdminCoordinationFeed
        feedSettings={{
          feedID: `subteam${subteamIdStr}`,
          name: USD.subteamMapping[subteamId],
          hookFeed: true,
          hookFeedId: "subteamParts",
          hookCondition: (task) => {
            return ASTFilterSolvesTrue(
              condition(
                "task.subteam",
                "eq",
                `subteam.${USD.subteamMapping[subteamId].replaceAll(" ", "_")}`,
              ),
              PAPERContext(task),
            );
          },
          position: { x: 0, y: 0, w: 1, h: 1, static: true },
        }}
      />
    </div>
  );
}
