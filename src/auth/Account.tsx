import { useContext } from "react";
import { MdCheckCircle, MdClose } from "react-icons/md";
import { Link } from "react-router";
import { cnw } from "../lib/tailwindUtil";
import { USD, USDUsingStoredConfig } from "../lib/unifiedStaticData";
import { obfuscate } from "../liveFeed/LiveFeedVersion";
import { AuthContext } from "./AuthWrapper";
import DeviceQR from "./DeviceQR";
import { fingerprint } from "./Fingerprinting";
import Logout from "./Logout";

export default function Account() {
  const auth = useContext(AuthContext);

  return (
    <div className="flex-1 p-5">
      <div className="flex justify-between flex-col md:flex-row items-start">
        <div>
          <h2 className="text-3xl font-bold tracking-wide">
            Account Management
          </h2>
          {auth.user && (
            <h4
              className={cnw(
                "text-red-500 inline-flex gap-1 items-center mt-1 text-lg",
                "text-green-500!",
                !!auth.claims?.verified,
              )}
            >
              {auth.claims?.verified ? (
                <>
                  Verified <MdCheckCircle />
                </>
              ) : (
                <>
                  Unverified <MdClose />
                </>
              )}
            </h4>
          )}
        </div>
        <div>
          <p className="text-xs text-gray-500 md:text-end">
            {auth.user?.uid ?? "Not logged in"}
            <br />
            {obfuscate(fingerprint)}
            <br />
            VR{auth.claims?.verified ? 1 : 0}&nbsp; FA
            {auth.claims?.feedAllow ? 1 : 0}&nbsp; DA
            {auth.isAllowedThisDevice ? 1 : 0}&nbsp; SC
            {USDUsingStoredConfig ? 1 : 0}
            <br />
            SINNCT#{Object.keys(USD.SINNCT).length}
          </p>
        </div>
      </div>
      <div className="mt-6 flex flex-col gap-3">
        <p>
          I can't be bothered to make 3 different pages for a proper login flow,
          you figure it out
        </p>
        <Logout />
        <div className="inline-flex">
          <Link
            to="/USD_Patcher"
            className="text-black p-2 px-3 rounded bg-white"
          >
            USD Patcher
          </Link>
        </div>
        {!!auth.claims?.admin && (
          <div className="inline-flex">
            <Link
              to="/admin"
              className="text-white p-2 px-3 rounded bg-red-500"
            >
              To Admin
            </Link>
          </div>
        )}
        {auth.user && (
          <div className="inline-flex">
            <div className="bg-white p-5 pt-3 rounded origin-bottom-left rotate-90 -translate-y-full md:translate-y-0 md:rotate-0">
              <DeviceQR />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
