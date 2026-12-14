import type { Unsubscribe } from "firebase/database";
import type { CollectionReference } from "firebase/firestore";
import type { LayoutItem } from "react-grid-layout";

// An object that updates based on a snapshot listener in firestore
export type Feed = {
  data: Task[];
  name: string;
  available: boolean;
  isAcquiring: boolean;
  unsubscribe: Unsubscribe;
  isDependent: boolean;
} & (
  | {
      isDependent: false;
      collectionRef: CollectionReference;
      hooks: string[];
      docsFromCache: number;
    }
  | {
      isDependent: true; // Allows for feeds to be dependents of other feeds so they don't need to create their own connection to the server
      hookFeedId: string; // The feed to hook into, it needs to already exist when aquireFeed is called
      hookCondition: (task: Task) => boolean; // Condition to be run on every task that is introduced under the parent feed so it filters into this feed
      hookLinked: boolean; // Weather the link to the parent feed has been established yet
    }
);

// An object for representing the visual nature of a feed, its settings, position, alongside any requirements for getting the Feed Object
export type VisualFeed = {
  feedID: string; // Unique identifier for feed manager to re-aquire feeds that are already setup for a specific query
  name: string;
  position: Partial<LayoutItem>;
} & (
  | {
      hookFeed: false;
      collectionRef: CollectionReference;
    }
  | {
      hookFeed: true; // Allows for feeds to be dependents of other feeds so they don't need to create their own connection to the server
      hookFeedId: string; // The feed to hook into, it needs to already exist when aquireFeed is called
      hookCondition: (task: Task) => boolean; // Condition to be run on every task that is introduced under the parent feed so it filters into this feed
    }
);

export const TaskStatus = {
  NotStarted: 0,
  Hold: 1,
  InProgress: 2,
  Done: 3,
  Outdated: 4,
} as const;

export const TaskPriority = {
  Low: 0,
  Medium: 1,
  High: 2,
  Urgent: 3,
} as const;

// TaskStatus as a type is a value of the TaskStatus "enum" above
export type TaskStatus = (typeof TaskStatus)[keyof typeof TaskStatus];
export type TaskPriority = (typeof TaskPriority)[keyof typeof TaskPriority];

export type UnresolvedTask = {
  status: TaskStatus;
  name: string;
  subteam: number;
  priority: TaskPriority;
  part: number;
  qty: number;
  due: Date;
  owner: number;
  machine: number;
  id: string;
  lastUpdated: Date;
};

export type Task = {
  raw: UnresolvedTask; // Raw data without conversion
  status: string;
  name: string;
  subteam: string;
  priority: string;
  pid: string;
  qty: number;
  due: Date;
  owner: string;
  machine: string;
  id: string;
};
