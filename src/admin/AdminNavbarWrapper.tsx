import { Link, Outlet, useLocation } from "react-router";
import { USD } from "../lib/unifiedStaticData";
import { subteamStringIndexDoesntExist } from "../lib/util";

export default function AdminNavbarWrapper() {
  const location = useLocation();

  return (
    <div className="bg-gray-950 h-full">
      <nav className="w-full bg-black border-b border-red-500 py-4 px-6 flex gap-3 overflow-x-auto">
        <Link
          className="text-2xl font-bold inline-flex justify-start items-center gap-3 min-w-fit"
          to="/"
        >
          <img src="/favicon.svg" className="h-5" alt="PAPER Logo" />
          PAPER
        </Link>
        {location.pathname
          .split("/")
          .slice(1)
          .map((component, index) => (
            <>
              <h6 className="text-2xl text-red-500 italic">/</h6>
              <Link
                className="text-2xl font-bold"
                to={location.pathname
                  .split("/")
                  .slice(0, 2 + index)
                  .join("/")}
              >
                {(() => {
                  if (!subteamStringIndexDoesntExist(component)) {
                    return USD.subteamPrefixMapping[Number(component)];
                  }
                  switch (component) {
                    case "admin":
                      return "Administration";
                    default:
                      return component.replace("_", " ");
                  }
                })()}
              </Link>
            </>
          ))}
      </nav>
      <Outlet />
    </div>
  );
}
