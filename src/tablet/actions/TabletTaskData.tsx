import LocaleTime from "../../lib/localeTime";
import { type Task, TaskStatus } from "../../lib/networking/types";
import { cnw } from "../../lib/tailwindUtil";

export default function TabletTaskData({
  task,
  isConfirm = true,
}: {
  task: Task;
  isConfirm?: boolean;
}) {
  return (
    <div>
      <h1 className="text-7xl font-bold mb-3">
        {isConfirm ? "Comfirm " : "Part "}
        <span style={{ fontFamily: "JetBrains Mono, monospace" }}>
          {task.pid}
        </span>
      </h1>
      {isConfirm && (
        <p className="text-3xl text-gray-500 mb-3">
          Make sure that the data below is correct
        </p>
      )}
      <table className="w-full lg:w-lg border border-gray-700 overflow-hidden text-2xl">
        <tbody>
          <tr>
            <td className="border border-gray-700 p-2">Status</td>
            <td
              className={cnw(
                "border border-gray-700 p-2",
                "bg-red-500/40",
                task.raw.status === TaskStatus.NotStarted,
                "bg-green-500/40",
                task.raw.status === TaskStatus.InProgress,
                "bg-blue-500/40",
                task.raw.status === TaskStatus.Done,
                "bg-yellow-500/40",
                task.raw.status === TaskStatus.Hold,
                "bg-gray-500/40",
                task.raw.status === TaskStatus.Outdated,
              )}
              style={{ fontFamily: "JetBrains Mono, monospace" }}
            >
              {task.status}
            </td>
          </tr>
          <tr>
            <td className="border border-gray-700 p-2">Name</td>
            <td
              className="border border-gray-700 p-2"
              style={{ fontFamily: "JetBrains Mono, monospace" }}
            >
              {task.name}
            </td>
          </tr>
          <tr>
            <td className="border border-gray-700 p-2">Machine</td>
            <td
              className="border border-gray-700 p-2"
              style={{ fontFamily: "JetBrains Mono, monospace" }}
            >
              {task.machine}
            </td>
          </tr>
          <tr>
            <td className="border border-gray-700 p-2">Subteam</td>
            <td
              className="border border-gray-700 p-2"
              style={{ fontFamily: "JetBrains Mono, monospace" }}
            >
              {task.subteam}
            </td>
          </tr>
          <tr>
            <td className="border border-gray-700 p-2">Priority</td>
            <td
              className="border border-gray-700 p-2"
              style={{ fontFamily: "JetBrains Mono, monospace" }}
            >
              {task.priority}
            </td>
          </tr>
          <tr>
            <td className="border border-gray-700 p-2">Qty</td>
            <td
              className="border border-gray-700 p-2"
              style={{ fontFamily: "JetBrains Mono, monospace" }}
            >
              {task.qty}
            </td>
          </tr>
          <tr>
            <td className="border border-gray-700 p-2">Due</td>
            <td
              className="border border-gray-700 p-2"
              style={{ fontFamily: "JetBrains Mono, monospace" }}
            >
              {LocaleTime(task.due)}
            </td>
          </tr>
          <tr>
            <td className="border border-gray-700 p-2">Owner</td>
            <td
              className="border border-gray-700 p-2"
              style={{ fontFamily: "JetBrains Mono, monospace" }}
            >
              {task.owner}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
