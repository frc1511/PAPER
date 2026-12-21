import { USD } from "../unifiedStaticData";
import { crackPartPrefix, fusePartPrefix } from "../util";
import {
  type HeaderIndexTable,
  headerIndicies,
  headerMarker,
} from "./PAWSconstants";
import PAWSProduceNewInfo from "./PAWSProduceNewInfo";
import {
  type PAWSData,
  PAWSExcelInterpError,
  type PAWSRawTableData as PAWSParsedData,
} from "./types";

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

function parseHeaderRow(headerRow: string[]): HeaderIndexTable {
  const indicies = Object.entries(headerIndicies).map(([key, headerQuery]) => {
    return [key, findHeader(headerRow, headerQuery.name, headerQuery.regex)];
  });
  return Object.fromEntries(indicies);
}

function attemptParseOfPartID(index: number, partHeader?: string) {
  if (partHeader === "") {
    // console.debug(`[ROW-${index + 1}] Rejected`);
    return { success: false, reason: "Empty" };
  }
  if (
    !partHeader ||
    partHeader.length < 4 ||
    !USD.subteamPrefixes.some((prefix) => partHeader.slice(0, 2).match(prefix))
  ) {
    console.warn(`[ROW-${index + 1}] Invalid part id - subteam`);
    return { success: false, reason: "Empty" };
  }
  const pidSubteam = USD.subteamPrefixes.indexOf(
    partHeader.slice(0, 2).toUpperCase(),
  );
  let pidNumber = -1;
  const split = partHeader.split("-");

  if (split.length > 2) {
    console.warn(`[ROW-${index + 1}] Invalid part id - Too many hyphens`);
    return {
      success: false,
      reason: `[ROW-${index + 1}] Invalid part id - Too many hyphens`,
    };
  }

  if (split.length === 1) {
    pidNumber = parseInt(partHeader.slice(2), 10);
    if (Number.isNaN(pidNumber)) {
      console.warn(`[ROW-${index + 1}] Invalid part id - Got NaN`);
      return {
        success: false,
        reason: `[ROW-${index + 1}] Invalid part id - Got NaN`,
      };
    }
  } else {
    pidNumber = parseInt(split[1], 10);
    if (Number.isNaN(pidNumber)) {
      console.warn(`[ROW-${index + 1}] Invalid part id - Got NaN`);
      return {
        success: false,
        reason: `[ROW-${index + 1}] Invalid part id - Got NaN`,
      };
    }
  }

  const partId = fusePartPrefix(pidSubteam, pidNumber);

  return {
    success: true,
    partId,
  };
}

export function PAWSExcelInterpret(raw: string, allowedPrefixes: number[]) {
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

    if (!allowedPrefixes.includes(crackPartPrefix(partId)[0])) {
      data.push({
        row: index + 1,
        success: false,
        type: "partNotAssigned",
        name: name ?? "No Name",
        pid: partIdReadable,
      });
      return;
    }

    if (
      data.find(
        (pawsData) =>
          pawsData.type !== "rowSkipped" && pawsData.pid === partIdReadable,
      )
    ) {
      data.push({
        row: index + 1,
        success: false,
        type: "error",
        pid: partIdReadable,
        reason: "Part already exists (duplicate Part ID)",
        name: name ?? "No Name",
      });
      return;
    }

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

    data.push(
      PAWSProduceNewInfo(
        row,
        index,
        partIdReadable,
        partId,
        nameHeaderIndex,
        processHeaderIndex,
        robotQtyHeaderIndex,
        spareQtyHeaderIndex,
      ) as PAWSData,
    );
  });

  console.log("Finished interpreting rows");

  const rawTableData: PAWSParsedData = {
    allData: allData,
    headerIndexTable: parseHeaderRow(headerRows[0]), // Do it again
  };

  return { data, rawTableData };
}
