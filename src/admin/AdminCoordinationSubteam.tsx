import { collection, or, query, where } from "firebase/firestore";
import { useCallback, useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { AuthContext } from "../auth/AuthWrapper";
import { ASTFilterSolvesTrue } from "../lib/AST/AST";
import { condition } from "../lib/AST/filterSpecBuilder";
import PAPERContext from "../lib/AST/PAPERcontext";
import { allPartsFeed, FeedManager } from "../lib/feedManager";
import { db } from "../lib/networking/firebase";
import type { Task } from "../lib/networking/types";
import { USD } from "../lib/unifiedStaticData";
import {
  subteamPrefixesWhereSubordinatesAreAllowed,
  subteamStringIndexDoesntExist,
} from "../lib/util";
import Error423 from "../liveFeed/Error423";
import AdminCoordinationFeed from "./AdminCoordinationFeed";
import PAWS from "./PAWS/PAWS";

export default function AdminCoordinationSubteam() {
  const { subteamIdStr } = useParams();
  const auth = useContext(AuthContext);
  const feedManager = useContext(FeedManager);
  const navigate = useNavigate();
  const [PAWSopen, setPAWSopen] = useState(false);

  let shouldFail = false;

  if (subteamStringIndexDoesntExist(subteamIdStr)) {
    shouldFail = true;
  } else if (
    !(
      Number(subteamIdStr) in
      subteamPrefixesWhereSubordinatesAreAllowed(
        auth.claims?.subteams as number[],
      )
    ) &&
    !auth.claims?.feedAllow
  ) {
    shouldFail = true;
  }

  useEffect(() => {
    if (shouldFail) {
      navigate("/admin/Coordination");
    } else {
      (async () => {
        if (
          !auth.claims ||
          !db ||
          (!auth.claims?.subteams && !auth.claims?.feedAllow)
        )
          return;

        if (auth.claims?.feedAllow) {
          feedManager.acquireFeed(allPartsFeed);
        } else {
          feedManager.acquireFeed({
            feedID: "subteamParts",
            name: "subteamParts",
            hookFeed: false,
            collectionRef: query(
              collection(db, "/parts"),
              or(
                where("subteam", "in", auth.claims.subteams),
                where("deleted", "==", true),
              ),
            ),
            position: {},
          });
        }
      })();
    }
  }, [navigate, shouldFail, auth.claims, feedManager.acquireFeed]);

  const subteamFeedHookCallback = useCallback(
    (task: Task) => {
      return ASTFilterSolvesTrue(
        condition("task.partPrefix", "eq", `${subteamIdStr}`),
        PAPERContext(task),
      );
    },
    [subteamIdStr],
  );

  useEffect(() => {
    console.log(auth.claims);
    feedManager.refreshDependent(`subteam${subteamIdStr}`);
  }, [feedManager.refreshDependent, subteamIdStr, auth.claims]);

  if (shouldFail) return;
  if (!auth.cachePersistenceAccessible) {
    return <Error423 />;
  }

  const subteamId = Number(subteamIdStr);

  return (
    <div className="p-5 overflow-y-auto h-full pb-32 flex flex-col">
      <div className="flex justify-between">
        <div>
          <h1 className="text-3xl font-bold">
            {USD.subteamPrefixMapping[subteamId]} Subteam
          </h1>
          <p className="text-gray-500 mb-5">
            Coordinate part production for the team from here. You'll be able to
            see and manage parts for your respective subteam.
          </p>
        </div>
        <div>
          <button
            onClick={() => setPAWSopen(true)}
            type="button"
            className="text-white p-2 px-3 rounded bg-blue-500 cursor-pointer hover:bg-blue-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            PAWS
          </button>
        </div>
      </div>
      <PAWS openModal={PAWSopen} setOpenModal={setPAWSopen} />
      <AdminCoordinationFeed
        feedSettings={{
          feedID: `subteam${subteamIdStr}`,
          name: USD.subteamPrefixMapping[subteamId],
          hookFeed: true,
          hookFeedId: auth.claims?.feedAllow ? "allParts" : "subteamParts",
          hookCondition: subteamFeedHookCallback,
          position: { x: 0, y: 0, w: 1, h: 1, static: true },
        }}
      />
    </div>
  );
}
