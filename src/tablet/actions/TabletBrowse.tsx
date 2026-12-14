import { type ReactNode, useContext, useState } from "react";
import { MdClose, MdOpenInNew, MdWarning } from "react-icons/md";
import { Link } from "react-router";
import { FeedManager } from "../../lib/feedManager";
import type { Task } from "../../lib/networking/types";
import { cnw } from "../../lib/tailwindUtil";
import Cell from "../../liveFeed/LiveFeedCell";
import TabletModal from "./TabletModal";
import TabletTaskData from "./TabletTaskData";
import useIsVirtualKeyboardOpen from "./useIsKeyboardOpen";

function FeedError({ children }: { children: ReactNode }) {
  return (
    <h6 className="h-full flex items-center justify-center text-red-500">
      <MdWarning className="size-12 me-2" />
      {children}
    </h6>
  );
}

export default function TabletBrowse() {
  const { isVirtualKeyboardOpen, elementHeightLimited } =
    useIsVirtualKeyboardOpen();
  const feedManager = useContext(FeedManager);

  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [searchText, setSearchText] = useState<string>("");

  function searchFilter(task: Task) {
    if (searchText === "") return true;
    if (task.name.toLowerCase().includes(searchText)) return true;
    if (task.pid.toLowerCase().includes(searchText)) return true;
    if (task.owner.toLowerCase().includes(searchText)) return true;
    if (task.subteam.toLowerCase().includes(searchText)) return true;
    if (task.status.toLowerCase().includes(searchText)) return true;
    if (task.priority.toLowerCase().includes(searchText)) return true;
    if (task.id.toLowerCase().includes(searchText)) return true;
    return false;
  }

  return (
    <div
      className={cnw(
        "p-5 m-12 my-4 lg:my-12 xl:mx-32",
        "flex flex-row-reverse items-start",
        isVirtualKeyboardOpen,
        "overflow-y-scroll",
        !isVirtualKeyboardOpen,
      )}
      ref={elementHeightLimited}
    >
      <div className="flex items-end justify-between mb-6">
        {!isVirtualKeyboardOpen && (
          <div>
            <h1 className="text-7xl font-bold mb-3">Part List</h1>
            <p className="text-3xl text-gray-500 mb-3">
              Tap a part to view more info
            </p>
            <Link
              to="/tablet/home/"
              className="mt-3 py-4 bg-blue-500 rounded-xl text-xl px-6 cursor-pointer inline-block"
            >
              Go Back
            </Link>
          </div>
        )}
        <div className="flex flex-col gap-3 text-right ps-6">
          <label className="text-4xl" htmlFor="BrowseSearch">
            Search
          </label>
          <div className="flex gap-3 border rounded border-gray-700 p-4 focus-within:border-blue-500 outline-none">
            <input
              type="search"
              id="BrowseSearch"
              className="text-xl outline-none"
              placeholder="Part #, Name, Owner, Subteam, Status, Priority"
              onChange={(e) =>
                setSearchText(e.target.value.toLowerCase().trim())
              }
            />
            {searchText !== "" && (
              <button
                type="button"
                onClick={() => {
                  setSearchText("");
                  const searchElement = document.querySelector(
                    "input[type=search]#BrowseSearch",
                  ) as HTMLInputElement;
                  searchElement.blur();
                  searchElement.value = "";
                }}
                className="text-2xl"
              >
                <MdClose />
              </button>
            )}
          </div>
          {isVirtualKeyboardOpen && (
            <Link
              to="/tablet/home/"
              className="mt-3 py-4 bg-blue-500 rounded-xl text-xl px-6 cursor-pointer inline-block text-center"
            >
              Go Back
            </Link>
          )}
        </div>
      </div>
      <div>
        {Object.entries(feedManager.feeds)
          .filter((feed) => !feed[1].isDependent)
          .map(
            ([feedId, feed]) =>
              ((feed.data.length === 0 && searchText === "") ||
                ((feed?.data ?? []) as Task[]).filter(searchFilter).length !==
                  0) && (
                <>
                  <h4 className="text-3xl lg:text-3xl font-bold mb-3">
                    {feed.name}
                  </h4>
                  <div className="flex-1 relative overflow-hidden mb-12">
                    {(!feed && (
                      <FeedError>
                        Feed {feedId} does not have a feed in feedManager
                      </FeedError>
                    )) ||
                      (feed.isAcquiring && (
                        <FeedError>Acquiring Live Feed</FeedError>
                      )) ||
                      (!feed.available && (
                        <FeedError>
                          Feed Unavilable - Not attempting to connect
                        </FeedError>
                      )) || (
                        <div className="overflow-y-scroll h-full">
                          <table className="w-full text-left table-fixed border-separate border-spacing-0 text-2xl">
                            <thead className="table-header-group h-8 sticky top-0 z-10 bg-gray-800">
                              <tr>
                                <th className="py-4 ps-5 w-42">Status</th>
                                <th className="py-4 ps-5 w-42 lg:w-auto">
                                  Name
                                </th>
                                <th className="py-4 ps-5 w-36">Priority</th>
                                <th className="py-4 ps-5 w-26">Part</th>
                                <th className="py-4 ps-5 w-42 lg:w-auto">
                                  Owner
                                </th>
                                <th className="py-4 px-5 w-18"></th>
                              </tr>
                            </thead>
                            <tbody>
                              {feed.data.length === 0 && (
                                <tr>
                                  <th
                                    className="h-full text-center text-gray-500 py-12 text-xl w-full bg-gray-800/30"
                                    colSpan={6}
                                  >
                                    No Parts
                                  </th>
                                </tr>
                              )}
                              {((feed?.data ?? []) as Task[])
                                .filter(searchFilter)
                                .map((task) => (
                                  <tr
                                    className="leading-none overflow-hidden h-4 bg-gray-800/30"
                                    key={task.id}
                                    onClick={() => {
                                      setSelectedTask(task);
                                    }}
                                  >
                                    {(
                                      [
                                        "status",
                                        "name",
                                        "priority",
                                        "pid",
                                        "owner",
                                      ] as Array<keyof Task>
                                    ).map((dataKey) => (
                                      <Cell
                                        task={task}
                                        dataKey={dataKey}
                                        key={task.id + dataKey}
                                        listStyle
                                      />
                                    ))}
                                    <td className="relative overflow-hidden whitespace-nowrap py-4 ps-5">
                                      <MdOpenInNew />
                                    </td>
                                  </tr>
                                ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                  </div>
                </>
              ),
          )}
      </div>
      <TabletModal
        openModal={!!selectedTask}
        closeModal={() => {
          setSelectedTask(null);
        }}
      >
        {selectedTask && (
          <TabletTaskData task={selectedTask} isConfirm={false} />
        )}
      </TabletModal>
    </div>
  );
}
