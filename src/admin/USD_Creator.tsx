import { useState } from "react";
import { USD } from "../lib/unifiedStaticData.ts";
import USD_Encrypter from "./USD_Encrypter2000.tsx";

function sameElements<T>(a: Array<T>, b: Array<T>): boolean {
  return (
    a.length === b.length &&
    [...a].sort().every((v, i) => v === [...b].sort()[i])
  );
}

function objectConformsTo(
  value: unknown,
  keyIsInt: boolean,
): value is Record<number | string, string> {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  return Object.entries(value).every(
    ([key, val]) =>
      (keyIsInt ? Number.isInteger(Number(key)) : typeof key === "string") &&
      typeof val === "string",
  );
}

function arrayConformsToNumber(value: unknown): value is Array<number> {
  if (!Array.isArray(value) || value === null) {
    return false;
  }

  return value.every((value) => typeof value === "number");
}

function arrayConformsToString(value: unknown): value is Array<number> {
  if (!Array.isArray(value) || value === null) {
    return false;
  }

  return value.every((value) => typeof value === "string");
}

function matchesKeys(
  expectedKeys: readonly number[],
  obj: Record<number, string>,
): boolean {
  const objKeys = Object.keys(obj);

  if (objKeys.length !== expectedKeys.length) {
    return false;
  }

  return expectedKeys.every((key) => Object.hasOwn(obj, key));
}

export function validateUSDJSON(text: string): string | undefined {
  let json: { [e: string]: unknown } | null = null;
  try {
    json = JSON.parse(text);
  } catch (e: unknown) {
    if (e instanceof SyntaxError) {
      return `Bad JSON! ${e.message}`;
    }
    return `Error! ${e}`;
  }
  if (!json) return "Something's wrong here";
  if (
    !sameElements(Object.keys(json), [
      "subteamMapping",
      "subteamPrefixes",
      "subteamPrefixMapping",
      "machines",
      "machineMapping",
      "SINNCT",
    ])
  )
    return "You have something wrong with your keys, only 'subteamMapping', 'machines', 'machineMapping' and 'SINNCT' are allowed";
  if (!objectConformsTo(json.subteamMapping, true))
    return "subteamMapping is supposed to be an object of type [key: int]: string (int wrapped in quotes b/c json is stupid)";
  if (!arrayConformsToNumber(json.machines))
    return "machines is supposed to be an array of numbers";
  if (!arrayConformsToString(json.subteamPrefixes))
    return "subteamPrefixes is supposed to be an array of strings";
  if (!arrayConformsToString(json.subteamPrefixMapping))
    return "subteamPrefixMapping is supposed to be an array of strings";
  if (!objectConformsTo(json.machineMapping, true))
    return "machineMapping is supposed to be an object of type [key: string]: string";
  if (!matchesKeys(json.machines, json.machineMapping))
    return "Each machine must have exactly one machineMapping entry and vice versa";
  if (!objectConformsTo(json.SINNCT, true))
    return "SINNCT is supposed to be an object of type [key: int]: string (int wrapped in quotes b/c json is stupid)";
}

export default function UnifiedStaticDataCreator() {
  const [text, setText] = useState(JSON.stringify(USD, null, 2));
  const [problems, setProblems] = useState<string | null>();

  return (
    <div className="p-5">
      <h1 className="text-3xl font-bold">USD Creator</h1>
      <p className="text-gray-500 mb-2">
        Create a temporary Unified Static Data config file for data
        synchronization
      </p>
      <textarea
        className="resize bg-gray-800 p-3 border border-gray-500 rounded max-w-full w-full h-96"
        onChange={(e) => {
          const text = e.target.value;
          setText(text);
          setProblems(validateUSDJSON(text) ?? null);
        }}
        value={text}
      />
      {problems && <p className="text-red-500 font-bold">{problems}</p>}
      <p className="text-gray-500 my-2">
        Machines is a list of numbers that correspond to the keys of the Machine
        Mappings so they can be converted to words. Subteam Mappings are
        essentially just a list of subteams that are present on your team and
        are available to chose from in dropdowns and will appear with that name
        on the live panel; numbers do not necessarily need to be sequential. Do
        not modify SINNCT, use the dedicated manager for more information and to
        update it.
      </p>
      <USD_Encrypter text={text} />
    </div>
  );
}
