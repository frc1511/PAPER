import { TaskStatus } from "../networking/types";
import { USD } from "../unifiedStaticData";
import { crackPartPrefix, fusePartPrefix } from "../util";
import {
  type PAWSData,
  PAWSExcelInterpError,
  type PAWSFinalData,
  type PAWSRawTableData as PAWSParsedData,
} from "./types";

const headerMarker = /^\$\$PAPER.HEADER\$\$$/gim;
const nameHeader = /Description|Name$/gim;
const partHeader = /Part No|Part #|Part Number/gim;
const processHeader = /Manufacturing Process|Part Manufacturer/gim;
const PAPERReadyHeader = /PAPER Ready|Ready for Paper/gim;
const dateIngestedHeader = /Date.*Ingested|Added.*PAPER/gim;
const lastStatusHeader =
  /Manufacturing Status|Fabrication Status|PAPER Status|Latest Status|Last Status/gim;
const ownerHeader = /Fabricator|Owner|Worker/gim;
const completeHeader = /Finished|Part Complete/gim;
const qtyRobotHeader = /Quantity per Robot|Robot Qty/gim;
const qtySpareHeader = /Spares per Robot|Spares Needed/gim;

function findHeader(
  headerRow: string[],
  humanName: string,
  regex: RegExp,
): number {
  const possibleHeaders: number[] = [];
  headerRow.forEach((value, index) => {
    if (value.match(regex)) possibleHeaders.push(index);
  });

  if (possibleHeaders.length <= 0)
    throw new PAWSExcelInterpError(
      `Header row does not contain ${humanName} column, it must match the JS regex ${regex}`,
    );
  else if (possibleHeaders.length > 1)
    throw new PAWSExcelInterpError(
      `Header row contains too many ${humanName} columns, matching the JS regex ${regex}`,
    );

  return possibleHeaders[0] as number;
}

// biome-ignore format: Looks better this way
function parseHeaderRow(headerRow: string[]) {
  // TODO: Make this a object and just iter over entries w/ regex
  const partHeaderIndex       = findHeader(headerRow, "Part Number", partHeader);
  const nameHeaderIndex       = findHeader(headerRow, "Part Name", nameHeader);
  const processHeaderIndex    = findHeader(headerRow, "Manufacturing Process", processHeader);
  const robotQtyHeaderIndex   = findHeader(headerRow, "QTY per Robot", qtyRobotHeader);
  const spareQtyHeaderIndex   = findHeader(headerRow, "Spare QTY", qtySpareHeader);
  const PAPERReadyHeaderIndex = findHeader(headerRow, "PAPER Ready", PAPERReadyHeader);
  const ingestDateHeaderIndex = findHeader(headerRow, "PAPER Ingest Date", dateIngestedHeader);
  const statusHeaderIndex     = findHeader(headerRow, "PAPER Status", lastStatusHeader);
  const ownerHeaderIndex      = findHeader(headerRow, "PAPER Owner", ownerHeader);
  const completeHeaderIndex   = findHeader(headerRow, "PAPER Complete", completeHeader);
  
  return {
    partHeaderIndex,
    nameHeaderIndex,
    processHeaderIndex,
    robotQtyHeaderIndex,
    spareQtyHeaderIndex,
    PAPERReadyHeaderIndex,
    ingestDateHeaderIndex,
    statusHeaderIndex,
    ownerHeaderIndex,
    completeHeaderIndex
  }
}

function attemptParseOfPartID(index: number, partHeader?: string) {
  if (partHeader === "") {
    // console.debug(`[ROW-${index + 1}] Rejected`);
    return { success: false };
  }
  if (
    !partHeader ||
    partHeader.length < 4 ||
    !USD.subteamPrefixes.some((prefix) => partHeader.slice(0, 2).match(prefix))
  ) {
    // console.warn(`[ROW-${index + 1}] Invalid part id - subteam`);
    return { success: false };
  }
  const pidSubteam = USD.subteamPrefixes.indexOf(
    partHeader.slice(0, 2).toUpperCase(),
  );
  let pidNumber = -1;
  const split = partHeader.split("-");

  if (split.length > 2) {
    console.warn(`[ROW-${index + 1}] Invalid part id - Too many hyphens`);
    return { success: false };
  }

  if (split.length === 1) {
    pidNumber = parseInt(partHeader.slice(2, partHeader.length - 1), 10);
    if (Number.isNaN(pidNumber)) {
      console.warn(`[ROW-${index + 1}] Invalid part id - Got NaN`);
      return { success: false };
    }
  } else {
    pidNumber = parseInt(split[1], 10);
    if (Number.isNaN(pidNumber)) {
      console.warn(`[ROW-${index + 1}] Invalid part id - Got NaN`);
      return { success: false };
    }
  }

  const partId = fusePartPrefix(pidSubteam, pidNumber);

  return {
    success: true,
    partId,
  };
}

export function PAWSExcelInterpret(raw: string) {
  const rawRows = raw.split("\n");
  const allData = rawRows.map((row) => row.split("\t"));

  if (allData.length < 10)
    throw new PAWSExcelInterpError("Not enough columns to begin parsing");

  const headerRows = allData.filter((row) =>
    row.some((cell) => cell.match(headerMarker)),
  );

  if (headerRows.length <= 0)
    throw new PAWSExcelInterpError(
      "Header row not marked please add $$PAPER.HEADER$$ somewhere in the header row",
    );
  else if (headerRows.length > 1)
    throw new PAWSExcelInterpError("Too many header row markers");

  const {
    partHeaderIndex,
    nameHeaderIndex,
    processHeaderIndex,
    robotQtyHeaderIndex,
    spareQtyHeaderIndex,
    PAPERReadyHeaderIndex,
    ingestDateHeaderIndex,
    statusHeaderIndex,
    ownerHeaderIndex,
    completeHeaderIndex,
  } = parseHeaderRow(headerRows[0]);

  const data: PAWSData[] = [];

  allData.forEach((row, index) => {
    const { success, partId } = attemptParseOfPartID(
      index,
      row.at(partHeaderIndex),
    );
    const name = row.at(nameHeaderIndex);

    if (!success || !partId) {
      if (row.at(partHeaderIndex) !== "") {
        data.push({
          row: index + 1,
          success: false,
          type: "rowSkipped",
          name: name ?? "No Name",
          reason: `"${row.at(partHeaderIndex)}" is an invalid part name`,
        });
      } else {
        if (row.every((cell) => cell === "")) return; // Empty rows get completly ignored
        data.push({
          row: index + 1,
          success: false,
          type: "rowSkipped",
          name: name ?? "No Name",
          reason: `Part column was empty`,
        });
      }
      return;
    }

    const partIdReadable = `${USD.subteamPrefixes[crackPartPrefix(partId)[0]] ?? "XX"}-${crackPartPrefix(partId)[1].toString().padStart(3, "0")}`;

    const ingestDateRaw = row.at(ingestDateHeaderIndex);
    const PAPERreadyRaw = row.at(PAPERReadyHeaderIndex);
    const notReady =
      !PAPERreadyRaw ||
      !["YES", "TRUE", "Y", "READY"].includes(PAPERreadyRaw.toUpperCase());
    if (ingestDateRaw && ingestDateRaw !== "") {
      // Old part
      data.push({
        row: index + 1,
        success: true,
        type: "old",
        name: name ?? "No Name",
        pid: partIdReadable,
        pidRaw: partId,
        ingestWarning: notReady,
      });
      console.log(
        `[ROW-${index + 1}] Successfuly found ${partIdReadable} which claims to already exist`,
      );
      return;
    }

    if (notReady) {
      data.push({
        row: index + 1,
        success: false,
        type: "partNotReady",
        name: name ?? "No Name",
        pid: partIdReadable,
      });
      console.warn(`[ROW-${index + 1}] Part (${partIdReadable}) not ready`);
      return;
    }

    if (!name || name === "") {
      data.push({
        row: index + 1,
        success: false,
        type: "error",
        pid: partIdReadable,
        reason: "no part name",
        name: "---",
      });
      console.warn(`[ROW-${index + 1}] Part (${partIdReadable}) has no name`);
      return;
    }

    const processRaw = row.at(processHeaderIndex);
    const machine = Object.entries(USD.machineMapping).find(
      ([_, machineName]) =>
        machineName.toLowerCase() === processRaw?.toLocaleLowerCase(),
    );
    if (!machine) {
      data.push({
        row: index + 1,
        success: false,
        type: "error",
        pid: partIdReadable,
        reason: "has a invalid manufactuer",
        name: name,
      });
      console.warn(
        `[ROW-${index + 1}] Part (${partIdReadable}) has a invalid manufactuer`,
      );
      return;
    }
    // TODO: Aliases for manufactuers

    const robotQtyRaw = row.at(robotQtyHeaderIndex);
    const spareQtyRaw = row.at(spareQtyHeaderIndex);
    if (
      (!robotQtyRaw || robotQtyRaw === "") &&
      (!spareQtyRaw || spareQtyRaw === "")
    ) {
      data.push({
        row: index + 1,
        success: false,
        type: "error",
        pid: partIdReadable,
        reason: "lacks any value in all quantity columns",
        name: name,
      });
      console.warn(`[ROW-${index + 1}] Part (${partIdReadable}) lacks any qty`);
      return;
    }
    const robotQty = parseInt(robotQtyRaw ?? "", 10);
    const spareQty = parseInt(spareQtyRaw ?? "", 10);

    let qtyTotal = 0;
    if (Number.isNaN(robotQty) && Number.isNaN(spareQty)) {
      data.push({
        row: index + 1,
        success: false,
        type: "error",
        pid: partIdReadable,
        reason: "every quantity column is not set to a number",
        name: name,
      });
      console.warn(
        `[ROW-${index + 1}] Part (${partIdReadable}) has every qty set to not a number`,
      );
      return;
    }

    if (!Number.isNaN(robotQty)) qtyTotal += robotQty;
    if (!Number.isNaN(spareQty)) qtyTotal += spareQty;

    data.push({
      row: index + 1,
      success: true,
      type: "new",
      pid: partIdReadable,
      pidRaw: partId,
      name: name,
      machine: parseInt(machine[0], 10) ?? 0,
      qty: qtyTotal,
      qtyWarning: Number.isNaN(robotQty) || Number.isNaN(spareQty),
    });
    console.log(
      `[ROW-${index + 1}] Successfuly found ${partIdReadable} which claims that it needs to be added`,
    );
  });

  console.log("Finished interpreting rows");

  const rawTableData: PAWSParsedData = {
    allData: allData,
    namedHederIndicies: {
      ingestDate: ingestDateHeaderIndex,
      status: statusHeaderIndex,
      owner: ownerHeaderIndex,
      complete: completeHeaderIndex,
    },
  };

  return { data, rawTableData };
}

const smallFormat: Intl.DateTimeFormatOptions = {
  year: "2-digit",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: undefined,
};

export function PAWSExcelGenerator(
  origionalExcelData: PAWSParsedData | null,
  finalData: PAWSFinalData[],
) {
  if (!origionalExcelData)
    return "OrigionalExcelData was null, your parts were likely added regardless (you'd've recevied an error on the previous page)";

  const headerIndicies = Object.values(origionalExcelData.namedHederIndicies);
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
    const lastDate = rows[rowIndex][origionalExcelData.namedHederIndicies.ingestDate - firstColumnIndex];
    rows[rowIndex][origionalExcelData.namedHederIndicies.ingestDate - firstColumnIndex] = lastDate === "" ? new Date().toLocaleString(undefined, smallFormat) : lastDate;
    rows[rowIndex][origionalExcelData.namedHederIndicies.owner      - firstColumnIndex] = data.part.owner;
    rows[rowIndex][origionalExcelData.namedHederIndicies.status     - firstColumnIndex] = data.part.status;
    rows[rowIndex][origionalExcelData.namedHederIndicies.complete   - firstColumnIndex] = data.part.raw.status === TaskStatus.Done ? "Done" : "";
  });

  const excelData = rows.map((row) => row.join("\t")).join("\n");

  return excelData;
}
