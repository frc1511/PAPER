import { type Task, TaskPriority, TaskStatus } from "../networking/types";
import { USD } from "../unifiedStaticData";
import { crackPartPrefix } from "../util";
import type { ASTContext } from "./types";

export default function PAPERContext(task: Task): ASTContext {
  return {
    vars: [],
    objects: [
      {
        name: "task",
        options: [
          {
            name: "machine",
            declaredType: "machine",
            value: task.raw.machine,
          },
          {
            name: "priority",
            declaredType: "priority",
            value: task.raw.priority,
          },
          {
            name: "status",
            declaredType: "status",
            value: task.raw.status,
          },
          {
            name: "subteam",
            declaredType: "subteam",
            value: task.raw.subteam,
          },
          // TODO: Add date
          {
            name: "name",
            value: task.raw.name,
          },
          {
            name: "qty",
            value: task.raw.qty,
          },
          {
            name: "owner",
            value: task.raw.owner,
          },
          {
            name: "id",
            value: task.raw.id,
          },
          {
            name: "part",
            value: task.raw.part,
          },
          {
            name: "partPrefix",
            value: crackPartPrefix(task.raw.part)[0],
          },
          {
            name: "partNumber",
            value: crackPartPrefix(task.raw.part)[1],
          },
        ],
      },
      {
        name: "machine",
        options: USD.machines.map((machine, index) => {
          return {
            name:
              USD.machineMapping[machine]?.replaceAll(" ", "_") ??
              `undef${index}`,
            value: machine,
          };
        }),
      },
      {
        name: "priority",
        options: Object.entries(TaskPriority).map(([name, value]) => {
          return {
            name: name.replaceAll(" ", "_"),
            value: value,
          };
        }),
      },
      {
        name: "status",
        options: Object.entries(TaskStatus).map(([name, value]) => {
          return {
            name: name.replaceAll(" ", "_"),
            value: value,
          };
        }),
      },
      {
        name: "subteam",
        options: Object.entries(USD.subteamMapping).map(([value, name]) => {
          return {
            name: name.replaceAll(" ", "_"),
            value: parseInt(value, 10),
          };
        }),
      },
      {
        name: "owner",
        options: Object.entries(USD.SINNCT).map(([value, name]) => {
          return {
            name: name.replaceAll(" ", "_"),
            value: parseInt(value, 10),
          };
        }),
      },
    ],
  };
}
