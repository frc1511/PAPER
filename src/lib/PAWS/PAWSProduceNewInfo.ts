import { USD } from "../unifiedStaticData";
import type { PAWSPartErrorable } from "./types";

export default function PAWSProduceNewInfo(
  row: string[],
  index: number,
  partIdReadable: string,
  partId: number,
  nameHeaderIndex: number,
  processHeaderIndex: number,
  robotQtyHeaderIndex: number,
  spareQtyHeaderIndex: number,
): PAWSPartErrorable {
  const name = row.at(nameHeaderIndex);

  if (!name || name === "") {
    console.warn(`[ROW-${index + 1}] Part (${partIdReadable}) has no name`);
    return {
      row: index + 1,
      success: false,
      type: "error",
      pid: partIdReadable,
      reason: "no part name",
      name: "---",
    };
  }

  const processRaw = row.at(processHeaderIndex);
  const machine = Object.entries(USD.machineMapping).find(
    ([_, machineName]) =>
      machineName.toLowerCase() === processRaw?.toLocaleLowerCase(),
  );
  if (!machine) {
    console.warn(
      `[ROW-${index + 1}] Part (${partIdReadable}) has a invalid manufactuer`,
    );
    return {
      row: index + 1,
      success: false,
      type: "error",
      pid: partIdReadable,
      reason: "has a invalid manufactuer",
      name: name,
    };
  }
  // TODO: Aliases for manufactuers

  const robotQtyRaw = row.at(robotQtyHeaderIndex);
  const spareQtyRaw = row.at(spareQtyHeaderIndex);
  if (
    (!robotQtyRaw || robotQtyRaw === "") &&
    (!spareQtyRaw || spareQtyRaw === "")
  ) {
    console.warn(`[ROW-${index + 1}] Part (${partIdReadable}) lacks any qty`);
    return {
      row: index + 1,
      success: false,
      type: "error",
      pid: partIdReadable,
      reason: "lacks any value in all quantity columns",
      name: name,
    };
  }
  const robotQty = parseInt(robotQtyRaw ?? "", 10);
  const spareQty = parseInt(spareQtyRaw ?? "", 10);

  let qtyTotal = 0;
  if (Number.isNaN(robotQty) && Number.isNaN(spareQty)) {
    console.warn(
      `[ROW-${index + 1}] Part (${partIdReadable}) has every qty set to not a number`,
    );
    return {
      row: index + 1,
      success: false,
      type: "error",
      pid: partIdReadable,
      reason: "every quantity column is not set to a number",
      name: name,
    };
  }

  if (!Number.isNaN(robotQty)) qtyTotal += robotQty;
  if (!Number.isNaN(spareQty)) qtyTotal += spareQty;

  console.log(
    `[ROW-${index + 1}] Successfuly found ${partIdReadable} which claims that it needs to be added`,
  );
  return {
    row: index + 1,
    success: true,
    type: "new",
    pid: partIdReadable,
    pidRaw: partId,
    name: name,
    machine: parseInt(machine[0], 10) ?? 0,
    qty: qtyTotal,
    qtyWarning: Number.isNaN(robotQty) || Number.isNaN(spareQty),
  };
}
