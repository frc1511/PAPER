import type { Task } from "../networking/types";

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

export type PAWSData = {
  row: number;
  name: string;
} & (
  | PAWSPart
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
      type: "error";
      pid: string;
      reason: string;
    }
);

export type PAWSFinalData = {
  // After sync checkup data / didSucceed
  part: Task;
  PAWSData: PAWSPart;
};

export type PAWSRawTableData = {
  allData: string[][];
  namedHederIndicies: {
    ingestDate: number;
    status: number;
    owner: number;
    complete: number;
  };
};
