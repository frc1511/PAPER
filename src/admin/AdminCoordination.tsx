import { useContext } from "react";
import { MdChevronRight, MdLockOutline } from "react-icons/md";
import { Link } from "react-router";
import { AuthContext } from "../auth/AuthWrapper";
import { USD } from "../lib/unifiedStaticData";
import { subteamPrefixesWhereSubordinatesAreAllowed } from "../lib/util";

export default function AdminCoordination() {
  const auth = useContext(AuthContext);

  const linkClassname =
    "text-gray-300 flex items-center py-3 hover:text-blue-500 text-lg ms-3 transition-all hover:translate-x-2 aria-disabled:pointer-events-none aria-disabled:text-gray-500";
  const h3Classname = "mt-6 mb-3 text-2xl font-bold";

  const allowedSubteams = subteamPrefixesWhereSubordinatesAreAllowed(
    auth.claims?.subteams as number[],
  );

  return (
    <div className="p-5 overflow-y-auto h-full pb-32">
      <h1 className="text-3xl font-bold">Coordination</h1>
      <p className="text-gray-500 mb-5">
        Coordinate part production for the team from here. You'll be able to see
        and manage parts for your respective subteam.
      </p>
      {Boolean(auth.claims?.feedAllow) && (
        <>
          <h3 className={h3Classname}>Global</h3>
          <Link
            to="/admin/Coordination/Global/Workload"
            className={linkClassname}
            aria-disabled={!auth.claims?.admin}
          >
            {auth.claims?.admin ? (
              <MdChevronRight className="text-3xl" />
            ) : (
              <MdLockOutline className="text-2xl m-1" />
            )}
            Student Workload
          </Link>
          <Link
            to="/admin/Coordination/Global/Intigration"
            className={linkClassname}
          >
            <MdChevronRight className="text-3xl" />
            Intigration
          </Link>
        </>
      )}

      <h3 className={h3Classname}>Subteams</h3>
      {USD.subteamPrefixMapping.map((name, index) => (
        <Link
          to={`/admin/Coordination/Subteam/${index}`}
          className={linkClassname}
          key={name}
          aria-disabled={
            !allowedSubteams.includes(index) && !auth.claims?.feedAllow
          }
        >
          {allowedSubteams.includes(index) || auth.claims?.feedAllow ? (
            <MdChevronRight className="text-3xl" />
          ) : (
            <MdLockOutline className="text-2xl m-1" />
          )}
          {name} Subteam
        </Link>
      ))}
    </div>
  );
}
