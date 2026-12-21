import { FirestoreError } from "firebase/firestore";
import {
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { MdDeleteForever, MdWarning } from "react-icons/md";
import { FeedManager } from "../lib/feedManager";
import deleteTask from "../lib/networking/deleteTask";
import type { Task, VisualFeed } from "../lib/networking/types";
import { toTitleCase } from "../lib/util";
import Cell from "../liveFeed/LiveFeedCell";

function LiveFeedError({ children }: { children: ReactNode }) {
  return (
    <h6 className="h-full flex items-center justify-center text-red-500">
      <MdWarning className="size-12 me-2" />
      {children}
    </h6>
  );
}

export default function AdminCoordinationFeed({
  feedSettings,
}: {
  feedSettings: VisualFeed;
}) {
  const feedManager = useContext(FeedManager);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      await feedManager.acquireFeed(feedSettings);
    })();
  }, [feedManager, feedSettings]);

  const feed = feedManager.feeds[feedSettings.feedID];
  const cols: {
    [keys in keyof Task]?: string;
  } = {
    status: "w-32",
    name: "w-32 2xl:w-auto",
    subteam: "w-32 2xl:w-auto",
    priority: "w-24",
    pid: "w-20",
    qty: "w-12",
    due: "w-32 2xl:w-auto",
    owner: "w-32 2xl:w-auto",
  };

  const attemptDeleteFactory = useCallback(
    (task: Task) => async () => {
      try {
        await deleteTask(task.raw.part);
      } catch (e: unknown) {
        if ((e as FirestoreError).code === "not-found") {
          setDeleteError("That part number does not exist");
        } else if (e instanceof FirestoreError) {
          setDeleteError(e.code);
        } else if (e instanceof Error) {
          setDeleteError(`${e.name}: ${e.message}`);
        } else {
          setDeleteError(String(e));
        }
        console.error(e);
      }
    },
    [],
  );

  return (
    <>
      <div
        className="rounded bg-gray-900 shadow-[8px_8px_0px] shadow-gray-950/40 inline-flex flex-col overflow-hidden w-full h-full"
        style={{ fontFamily: "JetBrains Mono, monospace" }}
      >
        <div className="flex-1 relative overflow-hidden">
          {(!feed && (
            <LiveFeedError>
              Feed "{feedSettings.name}"({feedSettings.feedID}) doesn't exist in
              feedManager yet
            </LiveFeedError>
          )) ||
            (feed.isAcquiring && (
              <LiveFeedError>Acquiring Live Feed</LiveFeedError>
            )) ||
            (!feed.available && (
              <LiveFeedError>
                Feed Unavilable - Not attempting to connect
              </LiveFeedError>
            )) ||
            (feed.data.length === 0 && (
              <h6 className="h-full flex items-center justify-center text-gray-500">
                No Parts
              </h6>
            )) || (
              <div className="border border-gray-700 overflow-y-scroll h-full">
                <table className="w-full text-left table-fixed border-separate border-spacing-0">
                  <thead className="table-header-group h-8 sticky top-0 z-10">
                    <tr>
                      {Object.entries(cols).map(([name, size]) => (
                        <th
                          className={`border border-gray-700 bg-gray-800 py-1 ps-2 ${size}`}
                          key={name}
                        >
                          {name === "pid" ? "Part" : toTitleCase(name)}
                        </th>
                      ))}
                      <th className="border border-gray-700 bg-gray-800 py-1 ps-2 w-12">
                        Del
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {((feed?.data ?? []) as Task[]).map((task) => (
                      <tr
                        className="leading-none overflow-hidden h-4 last:border-b border-gray-700"
                        key={task.id}
                      >
                        {Object.keys(cols).map((dataKey) => (
                          <Cell
                            task={task}
                            dataKey={dataKey as keyof Task}
                            key={task.id + dataKey}
                          />
                        ))}
                        <td
                          className="border border-gray-700 py-1 flex justify-center"
                          onClick={attemptDeleteFactory(task)}
                          onKeyDown={attemptDeleteFactory(task)}
                        >
                          <MdDeleteForever className="text-xl text-red-500" />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
        </div>
        <div />
      </div>
      {deleteError && <p className="text-red-500 font-bold">{deleteError}</p>}
    </>
  );
}
