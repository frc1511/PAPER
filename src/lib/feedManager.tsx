import type { FirebaseError } from "firebase/app";
import { collection, query, where } from "firebase/firestore";
import { produce } from "immer";
import { createContext, type ReactNode, useCallback, useState } from "react";
import { db } from "./networking/firebase";
import GetCachedFeed from "./networking/getFullFeed";
import subscribe from "./networking/subscribe";
import type { Feed, VisualFeed } from "./networking/types";

type ContextType = {
  feeds: {
    [fid: string]: Feed;
  };
  acquireFeed: (visual: VisualFeed) => Promise<void>;
  getOrDefault: (feedId: string) => Feed;
  refreshDependent: (feedId: string) => void;
};

export const allPartsFeed: VisualFeed = {
  feedID: "allParts",
  name: "All Parts",
  hookFeed: false,
  collectionRef: collection(db!, "/parts"),
  position: {},
};

const emptyFeed: Feed = {
  name: "INVALID",
  data: [],
  available: false,
  isAcquiring: false,
  unsubscribe: () => {},
  isDependent: true,
  hookFeedId: "",
  hookCondition: () => false,
  hookLinked: false,
};

const providerlessContext: ContextType = {
  feeds: {},
  acquireFeed: async () => {},
  getOrDefault: () => emptyFeed,
  refreshDependent: () => {},
};

export const FeedManager = createContext(providerlessContext);

export function FeedManagerProvider({ children }: { children: ReactNode }) {
  const [feeds_, setFeeds_] = useState<typeof providerlessContext.feeds>({});
  const [preConditionFailure, setPreConditionFailureActive] =
    useState<FirebaseError>();

  function setFeed(fid: string, feed: Partial<Feed>) {
    //@ts-expect-error
    setFeeds_((draft) => ({
      ...draft,
      [fid]: {
        ...(draft[fid] ?? {}),
        ...feed,
      },
    }));
  }

  const getOrDefault = useCallback(
    (feedId: string) => {
      return Object.keys(feeds_).includes(feedId) ? feeds_[feedId] : emptyFeed;
    },
    [feeds_],
  ); // I don't want to fuck with stale states bro

  async function acquireFeed(visual: VisualFeed) {
    const feedId = visual.feedID;
    if (!feedId) return;

    // MARK: Dependent Feed
    if (visual.hookFeed) {
      const feedProto: Feed = {
        name: visual.name,
        data: [],
        available: false,
        isAcquiring: false,
        unsubscribe: () => {},
        isDependent: true,
        hookFeedId: visual.hookFeedId,
        hookCondition: visual.hookCondition,
        hookLinked: false,
      };

      // Exists as a feed in feeds already
      if (Object.keys(feeds_).includes(feedId)) {
        const feed = feeds_[feedId];
        if (!feed.isDependent) return; // Typecheck; Shouldn't be possible...
        if (feed.isAcquiring || feed.available || feed.hookLinked) return; // Already set
        // Hook not linked at this point but it exists
      }

      setFeeds_(
        produce((draft) => {
          // Partent feed for this depedent feed exists
          if (Object.keys(draft).includes(feedProto.hookFeedId)) {
            console.log("Slave found master feed");
            if (draft[feedProto.hookFeedId].isDependent) return; // Typecheck
            // Add depndent feed to the parent feed
            //@ts-expect-error
            draft[feedProto.hookFeedId].hooks = [
              //@ts-expect-error
              ...draft[feedProto.hookFeedId].hooks,
              feedId,
            ];

            // Sync the dependent feed with the parent feed
            draft[feedId] = {
              ...feedProto,
              data: draft[feedProto.hookFeedId].data.filter(
                feedProto.hookCondition,
              ),
              available: draft[feedProto.hookFeedId].available,
              isAcquiring: draft[feedProto.hookFeedId].isAcquiring,
              hookLinked: true,
            };
            return; // Found it so stop
          }
          // Didn't find it so store it
          draft[feedId] = { ...feedProto, isAcquiring: true };
        }),
      );
      return;
    }

    // MARK: Not dependent feed

    // Feed exists
    if (Object.keys(feeds_).includes(feedId)) {
      if (feeds_[feedId].isAcquiring || feeds_[feedId].available) return;
      console.log("Resuming master aquisition");
      setFeed(feedId, { ...feeds_[feedId], isAcquiring: true });
    } else {
      console.log("Master blank registered");
      setFeed(feedId, {
        name: visual.name,
        data: [],
        latestUpdate: new Date(),
        available: false,
        isAcquiring: true,
        collectionRef: visual.collectionRef,
        isDependent: false,
        hooks: [],
        unsubscribe: () => {},
        docsFromCache: 0,
      } as Feed);
    }

    const data = (await GetCachedFeed(visual.collectionRef)).filter((v) => !!v);
    console.log("Master fetched feeds");

    setFeeds_(
      produce((draft) => {
        draft[feedId].data = data;
        draft[feedId].available = true;
        draft[feedId].isAcquiring = false;

        if (!draft[feedId].isDependent) {
          // Check for feeds that link to this one but haven't been registered yet
          Object.entries(draft).forEach(([hookId, feed]) => {
            if (feed.isDependent) {
              if (
                feed.hookFeedId === feedId &&
                !draft[feedId].isDependent &&
                feed.isDependent
              ) {
                // These last two terms (in the if) are just for type checking, they should already be true
                console.log("Master found hook not linked");
                draft[feedId].hooks = [...draft[feedId].hooks, hookId];
                draft[hookId] = {
                  ...feed,
                  data: feed.data.filter(feed.hookCondition),
                  available: feed.available,
                  isAcquiring: feed.isAcquiring,
                  hookLinked: true,
                };
              }
            }
          });

          console.log("Hooks:", draft[feedId].hooks.length);

          draft[feedId].hooks.forEach((hookId) => {
            if (!draft[hookId].isDependent) return;
            draft[hookId].data = draft[feedId].data.filter(
              draft[hookId].hookCondition,
            );
            draft[hookId].available = true;
            draft[hookId].isAcquiring = false;
          });

          const sortedUpdateTimes = data
            .map((value) => value.raw.lastUpdated)
            .sort();
          draft[feedId].docsFromCache = sortedUpdateTimes.length;

          draft[feedId].unsubscribe = subscribe(
            query(
              visual.collectionRef,
              where(
                "lastUpdated",
                ">",
                sortedUpdateTimes.length === 0
                  ? new Date(0)
                  : sortedUpdateTimes[sortedUpdateTimes.length - 1],
              ),
            ),
            (newTask, del) => {
              setFeeds_(
                produce((draft) => {
                  console.log("Ingested doc");
                  function dealWithTask(draftFeedId: string) {
                    const index = draft[draftFeedId].data.findIndex(
                      (task) => task.id === newTask.id,
                    );
                    if (del) {
                      if (index === -1) return; // Already deleted, don't delete from the end
                      draft[draftFeedId].data.splice(index, 1);
                      return;
                    }
                    if (index === -1) {
                      draft[draftFeedId].data.push(newTask);
                    } else {
                      // Aksually this is a update not a new task
                      draft[draftFeedId].data[index] = newTask;
                    }
                  }
                  dealWithTask(feedId);

                  const feedCopy = draft[feedId];
                  if (!feedCopy.isDependent) {
                    feedCopy.hooks.forEach((hookId) => {
                      if (!draft[hookId].isDependent) return;
                      if (del || draft[hookId].hookCondition(newTask)) {
                        dealWithTask(hookId);
                      }
                    });
                  }
                }),
              );
            },
            (e) => setPreConditionFailureActive(e),
          );
        }
      }),
    );
  }

  function refreshDependent(feedId: string) {
    console.log("Refeshing", feedId);

    setFeeds_(
      produce((draft) => {
        // Not hook so throw out
        if (!draft[feedId]?.isDependent) return;

        // No hook feed
        if (!draft[draft[feedId].hookFeedId]) return;

        draft[feedId].data = draft[draft[feedId].hookFeedId].data.filter(
          draft[feedId].hookCondition,
        );
      }),
    );
  }

  return (
    <FeedManager
      value={{
        feeds: feeds_,
        acquireFeed: acquireFeed,
        getOrDefault: getOrDefault,
        refreshDependent: refreshDependent,
      }}
    >
      {preConditionFailure && (
        <p className="bg-red-500 p-5 wrap-break-word">
          [{preConditionFailure.code}] {preConditionFailure.message}
          <br />
          <br />
          Please call the PAPER manager to perminatly fix this error.
        </p>
      )}
      {children}
    </FeedManager>
  );
}
