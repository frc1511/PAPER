import { USD } from "./unifiedStaticData";

export function getKeyByValue(value: unknown, object: object) {
  return Object.keys(object).find(
    (key) => object[key as keyof typeof object] === value,
  );
}

export function separateByCamelCase(str: string) {
  return str.replace(/([a-z])([A-Z])/g, "$1 $2");
}

export function pseudoEnumName(value: unknown, object: object) {
  const enumName = getKeyByValue(value, object);
  if (!enumName) return "unknown";

  return separateByCamelCase(enumName);
}

export function dayOf(date: Date) {
  date.setMilliseconds(0);
  date.setSeconds(0);
  date.setMinutes(0);
  date.setHours(0);
  return date;
}

export function toTitleCase(str: string) {
  return str.replace(
    /\w\S*/g,
    (text) => text.charAt(0).toUpperCase() + text.substring(1).toLowerCase(),
  );
}

export function firstCaps(str: string) {
  return str.charAt(0).toUpperCase() + str.substring(1);
}

export function crackPartPrefix(partNumber: number) {
  const pid = partNumber & 0b0000111111111111;
  const subsystem = (partNumber & 0b1111000000000000) >> 12;

  return [subsystem, pid];
}

export function fusePartPrefix(subsystem: number, pid: number) {
  let partNumber = pid;
  partNumber |= subsystem << 12;

  return partNumber;
}

export function subteamStringIndexDoesntExist(subteamIdStr?: string) {
  return (
    !subteamIdStr ||
    Number.isNaN(Number(subteamIdStr)) ||
    Number(subteamIdStr) < 0
  );
}

export function subteamPrefixesWhereSubordinatesAreAllowed(
  allowedSubordinates?: number[],
): number[] {
  return USD.subteamPrefixSubordinates
    .map((subordinates, index) => {
      if (
        subordinates.filter((value) =>
          (allowedSubordinates ?? []).includes(value),
        ).length > 0
      )
        return index;
      return -1;
    })
    .filter((v) => v >= 0);
}

export function isSubteamCoordinator(subteamsClaim: unknown) {
  try {
    return Boolean(
      subteamsClaim && (subteamsClaim as Array<number>).length > 0,
    );
  } catch {
    return false;
  }
}
