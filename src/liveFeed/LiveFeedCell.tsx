import LocaleTime from "../lib/localeTime";
import { type Task, TaskPriority, TaskStatus } from "../lib/networking/types";
import { cnw } from "../lib/tailwindUtil";
import "./LiveFeedCell.css";
import useOverflow from "./useOverflow";

// DataKey represents the key in `task` that this cell represents
export default function Cell({
  task,
  dataKey,
  listStyle = false,
}: {
  task: Task;
  dataKey: keyof Task;
  listStyle?: boolean;
}) {
  const { ref, overflowing, overflowingAmount } =
    useOverflow<HTMLTableCellElement>();

  return (
    <td
      className={cnw(
        "relative overflow-hidden whitespace-nowrap",
        "border border-gray-700 py-1.5 ps-2",
        !listStyle,
        "py-4 ps-5",
        listStyle,
        "bg-red-500/40",
        dataKey === "priority" && task.raw.priority === TaskPriority.High,
        "bg-yellow-500/40",
        dataKey === "priority" && task.raw.priority === TaskPriority.Medium,
        "bg-blue-500/40",
        dataKey === "priority" && task.raw.priority === TaskPriority.Low,
        "bg-red-500/40",
        dataKey === "status" && task.raw.status === TaskStatus.NotStarted,
        "bg-green-500/40",
        dataKey === "status" && task.raw.status === TaskStatus.InProgress,
        "bg-blue-500/40",
        dataKey === "status" && task.raw.status === TaskStatus.Done,
        "bg-yellow-500/40",
        dataKey === "status" && task.raw.status === TaskStatus.Hold,
        "bg-gray-500/40",
        dataKey === "status" && task.raw.status === TaskStatus.Outdated,
        "line-through",
        task.raw.status === TaskStatus.Outdated,
        "text-gray-500",
        (
          [TaskStatus.Outdated, TaskStatus.Done, TaskStatus.Hold] as number[]
        ).includes(task.raw.status),
        "seeMe",
        !listStyle &&
          (task.raw.priority === TaskPriority.Urgent ||
            (task.due < new Date() &&
              (
                [TaskStatus.InProgress, TaskStatus.NotStarted] as number[]
              ).includes(task.raw.status))),
      )}
      ref={ref}
    >
      <span
        className={cnw(
          "top-1.5",
          !listStyle,
          "top-4",
          listStyle,
          "marquee",
          overflowing,
        )}
        style={
          {
            "--overflow": `${overflowingAmount}px`,
            "--duration": `${overflowingAmount ** 0.8 / 8}s`,
          } as React.CSSProperties
        }
      >
        {(() => {
          if (dataKey === "due") return LocaleTime(task[dataKey]);
          else if (typeof task[dataKey] === "string") return task[dataKey];
          else return task[dataKey].toString();
        })()}
      </span>
    </td>
  );
}
