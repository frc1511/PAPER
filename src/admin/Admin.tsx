import { MdChevronRight } from "react-icons/md";
import { Link } from "react-router";
import { USD } from "../lib/unifiedStaticData";

export default function Admin() {
  const linkClassname =
    "text-gray-300 flex items-center py-3 hover:text-blue-500 text-lg ms-3 transition-all hover:translate-x-2";
  const h3Classname = "mt-6 mb-3 text-2xl font-bold";

  return (
    <div className="p-5 overflow-y-scroll h-full pb-32">
      <h1 className="text-3xl font-bold">Administration</h1>
      <p className="text-gray-500 mb-5">
        This will allow you to access some functions not otherwise available to
        the rest of the team, admin/manager.py will allow you to modify access
        permissions for users other than device authorization.
      </p>

      <h2 className="mt-6 mb-6 text-3xl font-bold">Coordination</h2>
      <div className="ms-4">
        <h3 className={h3Classname}>Global</h3>
        <Link
          to="/admin/Coordination/Global/Workload"
          className={linkClassname}
        >
          <MdChevronRight className="text-3xl" />
          Student Workload
        </Link>
        <Link
          to="/admin/Coordination/Global/Intigration"
          className={linkClassname}
        >
          <MdChevronRight className="text-3xl" />
          Intigration
        </Link>

        <h3 className={h3Classname}>Subteams</h3>
        {Object.entries(USD.subteamMapping).map(([k, name]) => (
          <Link
            to={`/admin/Coordination/Subteam/${k}`}
            className={linkClassname}
            key={k}
          >
            <MdChevronRight className="text-3xl" />
            {name} Subteam
          </Link>
        ))}
      </div>

      <h2 className="mt-6 mb-6 text-3xl font-bold">SysAdmin</h2>
      <div className="ms-4">
        <h3 className={h3Classname}>Users</h3>
        <Link to="/admin/SysAdmin/Users/Device_Auth" className={linkClassname}>
          <MdChevronRight className="text-3xl" />
          Authorize New Device
        </Link>

        <h3 className={h3Classname}>Schema Configuratoin</h3>
        <Link
          to="/admin/SysAdmin/Schema_Configuration/USD_Creator"
          className={linkClassname}
        >
          <MdChevronRight className="text-3xl" />
          Create USD Config File
        </Link>
        <Link
          to="/admin/SysAdmin/Schema_Configuration/SINNCT_Management"
          className={linkClassname}
        >
          <MdChevronRight className="text-3xl" />
          SINNCT Management
        </Link>
      </div>
    </div>
  );
}
