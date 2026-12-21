import USDConfig from "../../USD.cfg.ts"; // RTFM

declare const __BUILD_TIME__: string;

type ContextType = {
  subteamMapping: {
    [k: number]: string;
  };
  subteamPrefixes: string[]; // Up to 15 allowed
  subteamPrefixMapping: string[]; // Mapping of the prexies above to the name of a subteam for a coordinator, index === index of prefix
  subteamPrefixSubordinates: number[][]; // Mapping of the prefix indicies to the generic subteam mapping that they fall under
  machines: number[];
  machineMapping: {
    [machineId: number]: string;
  };
  SINNCT: {
    // Student Identification Number Name Conversion Table
    [SID: number]: string; // Student Identification Number
  };
};

let USDUsingStored = false;
let StoredData: ContextType | null = null;

if (typeof localStorage !== "undefined") {
  const storedUSDRaw = localStorage.getItem("USDConfig");
  const storedUSDVersionRaw = localStorage.getItem("USDConfigVersion");

  if (storedUSDRaw && storedUSDVersionRaw) {
    const storedVersion = parseInt(storedUSDVersionRaw, 10);
    const bakedVersion = parseInt(__BUILD_TIME__, 10);

    if (storedVersion < bakedVersion) {
      localStorage.removeItem("USDConfig");
      localStorage.removeItem("USDConfigVersion");
    } else {
      try {
        StoredData = JSON.parse(storedUSDRaw);
        USDUsingStored = true;
      } catch {
        localStorage.removeItem("USDConfig");
        localStorage.removeItem("USDConfigVersion");
      }
    }
  }
}

export const USDUsingStoredConfig = USDUsingStored;

export const USD: ContextType = StoredData ?? USDConfig;
