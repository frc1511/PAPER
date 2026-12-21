import type { Task } from "../networking/types";
import type { HeaderIndexTable } from "./PAWSconstants";

export class PAWSExcelInterpError extends Error {
  constructor(msg: string) {
    super(msg);
    this.name = "PAWSExcelInterpError";

    Object.setPrototypeOf(this, PAWSExcelInterpError.prototype);
  }
}

export type PAWSPart = {
  success: true;
  pidRaw: number;
  pid: string;
  name: string;
  row: number;
} & (
  | {
      type: "old";
      ingestWarning: boolean;
    }
  | {
      type: "new";
      machine: number;
      qty: number;
      qtyWarning: boolean;
    }
);

export type PAWSPartErrorable = (
  | PAWSPart
  | {
      success: false;
      type: "error";
      pid: string;
      reason: string;
    }
) & {
  row: number;
  name: string;
};

export type PAWSData = {
  row: number;
  name: string;
} & (
  | PAWSPartErrorable
  | {
      success: false;
      type: "rowSkipped";
      reason: string;
    }
  | {
      success: false;
      type: "partNotReady";
      pid: string;
    }
  | {
      success: false;
      type: "partNotAssigned";
      pid: string;
    }
);

export type PAWSFinalData = {
  // After sync checkup data / didSucceed
  part: Task;
  PAWSData: PAWSPart;
};

export type PAWSRawTableData = {
  allData: string[][];
  headerIndexTable: HeaderIndexTable;
};
