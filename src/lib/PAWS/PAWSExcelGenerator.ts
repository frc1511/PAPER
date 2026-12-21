import { TaskStatus } from "../networking/types";
import { exportDateTimeFormat } from "./PAWSconstants";
import type {
  PAWSFinalData,
  PAWSRawTableData as PAWSParsedData,
} from "./types";

export function PAWSExcelGenerator(
  origionalExcelData: PAWSParsedData | null,
  finalData: PAWSFinalData[],
) {
  if (!origionalExcelData)
    return "OrigionalExcelData was null, your parts were likely added regardless (you'd've recevied an error on the previous page)";

  const headerIndicies = [
    origionalExcelData.headerIndexTable.ingestDateHeaderIndex,
    origionalExcelData.headerIndexTable.ownerHeaderIndex,
    origionalExcelData.headerIndexTable.statusHeaderIndex,
    origionalExcelData.headerIndexTable.completeHeaderIndex,
  ];
  const firstColumnIndex = Math.min(...headerIndicies);
  const lastColumnIndex = Math.max(...headerIndicies);

  const rows = origionalExcelData.allData.map((parsedRow) =>
    parsedRow.slice(
      firstColumnIndex,
      lastColumnIndex === parsedRow.length ? undefined : lastColumnIndex + 1,
    ),
  );
  console.log(origionalExcelData.allData, rows);

  // biome-ignore format: Readability
  finalData.forEach((data) => {
    const rowIndex = data.PAWSData.row - 1; // Undo the +1 offset we add for the UI
    const lastDate = rows[rowIndex][origionalExcelData.headerIndexTable.ingestDateHeaderIndex - firstColumnIndex];
    rows[rowIndex][origionalExcelData.headerIndexTable.ingestDateHeaderIndex - firstColumnIndex] = lastDate === "" ? new Date().toLocaleString(undefined, exportDateTimeFormat) : lastDate;
    rows[rowIndex][origionalExcelData.headerIndexTable.ownerHeaderIndex      - firstColumnIndex] = data.part.owner;
    rows[rowIndex][origionalExcelData.headerIndexTable.statusHeaderIndex     - firstColumnIndex] = data.part.status;
    rows[rowIndex][origionalExcelData.headerIndexTable.completeHeaderIndex   - firstColumnIndex] = data.part.raw.status === TaskStatus.Done ? "Done" : "";
  });

  const excelData = rows.map((row) => row.join("\t")).join("\n");

  return excelData;
}
