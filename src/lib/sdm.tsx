import { Separator } from "@base-ui/react";
import { type ReactNode, useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../auth/AuthWrapper";
import { fingerprint } from "../auth/Fingerprinting";
import { FeedManager } from "./feedManager";
import { USD, USDUsingStoredConfig } from "./unifiedStaticData";

declare const __BUILD_TIME__: string;
declare const __GIT_HASH__: string;
declare const __MODIFIED__: string;
declare const __VERSION__: string;

// State Debug Machine
export function SDM({ children }: { children: ReactNode }) {
  const targetWord = "sdmdebug";
  const buffer = useRef("");
  const [displaySDM, setDisplaySDM] = useState<boolean>(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.length !== 1) return;

      buffer.current += e.key.toLowerCase();
      buffer.current = buffer.current.slice(-targetWord.length);
      if (buffer.current === targetWord) {
        setDisplaySDM((displaying) => !displaying);
        buffer.current = "";
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      {children}
      {displaySDM && <SDM_ />}
    </>
  );
}

function SDM_() {
  const auth = useContext(AuthContext);
  const feedManager = useContext(FeedManager);

  return (
    <p className="absolute top-1 right-1 p-2 bg-black/70 text-white font-mono text-xs overflow-y-auto h-full z-10000">
      SDM: V1.0
      <br />
      VERSION: {__VERSION__}
      <br />
      GIT HASH: {__GIT_HASH__}
      <br />
      {__MODIFIED__ !== "0" && (
        <>
          | MODIFIED: +{__MODIFIED__}
          <br />
        </>
      )}
      BUILD TIME: {__BUILD_TIME__}
      <br />
      UID: {auth.user?.uid}
      <br />
      FINGERPRINT: {fingerprint}
      <br />
      <Separator orientation="vertical" className="mt-2 h-px bg-gray-800" />
      <span className="font-bold text-lg">AUTH</span>
      <br />
      CLAIMS VALID: {auth.claims ? "True" : "False"}
      <br />| VERFIED: {auth.claims?.verified ? "True" : "False"}
      <br />| FEED ALLOW: {auth.claims?.feedAllow ? "True" : "False"}
      <br />| TABLET ALLOW: {auth.claims?.tabletAllowed ? "True" : "False"}
      <br />| SUBTEAMS:{" "}
      {((auth.claims?.subteams as Array<number>) ?? []).join(", ")}
      <br />
      DEVICE ALLOW: {auth.isAllowedThisDevice ? "True" : "False"}
      <br />
      <Separator orientation="vertical" className="mt-2 h-px bg-gray-800" />
      <span className="font-bold text-lg">USD</span>
      <br />
      USD MODIFED (STORED) CONFIG: {USDUsingStoredConfig ? "True" : "False"}
      <br />
      USD MACHINE LENGTH: {USD.machines.length}
      <br />
      USD MACHINE MAPPING LENGTH: {Object.keys(USD.machineMapping).length}
      <br />
      {Object.entries(USD.machineMapping).map(([machine, name]) => (
        <>
          | MACHINE {machine} -&gt; {name}
          <br />
        </>
      ))}
      USD SUBTEAM PREFIX LENGTH: {Object.keys(USD.subteamPrefixes).length}
      <br />
      {USD.subteamPrefixes.map((prefix, i) => (
        <>
          | PREFIX 0b{i.toString(2).padStart(4, "0")} -&gt; {prefix}
          <br />
        </>
      ))}
      USD SINNCT LENGTH: {Object.keys(USD.SINNCT).length}
      <br />
      {Object.entries(USD.SINNCT).map(([studentId, student]) => (
        <>
          | STUDENT ID {studentId} -&gt; {student}
          <br />
        </>
      ))}
      USD SUBTEAM MAPPING LENGTH: {Object.keys(USD.subteamMapping).length}
      <br />
      {Object.entries(USD.subteamMapping).map(([subteamId, subteam]) => (
        <>
          | SUBTEAM ID {subteamId} -&gt; {subteam}
          <br />
        </>
      ))}
      <Separator orientation="vertical" className="mt-2 h-px bg-gray-800" />
      <span className="font-bold text-lg">FEEDS</span>
      <br />
      FEEDS: {Object.keys(feedManager.feeds).length}
      <br />
      {Object.entries(feedManager.feeds).map(([feedId, feed], index) => (
        <>
          <Separator orientation="vertical" className="mt-2 h-px bg-gray-800" />
          <span className="font-bold">FEED {index + 1}</span>
          <br />
          ID: {feedId} <br />
          DEPENDENT: {feed.isDependent ? "True" : "False"} <br />
          AVAILABLE: {feed.available ? "True" : "False"} <br />
          IS ACQUIRING: {feed.isAcquiring ? "True" : "False"} <br />
          {feed.isDependent ? (
            <>
              | PARENT FEED: {feed.hookFeedId}
              <br />
            </>
          ) : (
            <>
              | DEPENDENT FEEDS({feed.hooks.length}): {feed.hooks.join(", ")}
              <br />| DOCS FROM CACHE: {feed.docsFromCache}
              <br />
            </>
          )}
          DATA LENGTH: {feed.data.length} <br />| DATA PREVIEW:{" "}
          {feed.data.slice(0, 5).map((task, i) => {
            return (i !== 0 ? ", " : "") + task.name;
          })}{" "}
          <br />
        </>
      ))}
    </p>
  );
}
