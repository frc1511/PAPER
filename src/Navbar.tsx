import { useContext } from "react";
import {
  MdAdd,
  MdLiveTv,
  MdOutlineAccountCircle,
  MdOutlineFlightTakeoff,
  MdOutlineShield,
  MdTablet,
  MdUpdate,
} from "react-icons/md";
import { Link } from "react-router";
import { AuthContext } from "./auth/AuthWrapper";
import { cnw } from "./lib/tailwindUtil";
import { isSubteamCoordinator } from "./lib/util";

export default function Navbar({ className }: { className?: string }) {
  const auth = useContext(AuthContext);

  return (
    <nav
      className={cnw(
        "flex items-center gap-4 border border-gray-700 rounded-full py-2 px-4",
        className ?? "",
      )}
    >
      <div className="inline-flex items-center">
        <Link to={"/"} className="inline-flex justify-start items-center gap-3">
          <img src="/favicon.svg" className="h-5" alt="PAPER Logo" />
          <h6 className="hidden md:block">PAPER</h6>
        </Link>
      </div>
      {auth.user && (
        <>
          <Link
            to={"/addTask"}
            className="inline-flex justify-center items-center gap-1 h-6"
          >
            <MdAdd size={24} />
            Add Task
          </Link>
          {auth.claims?.feedAllow && (
            <Link
              to={"/livefeed"}
              className="inline-flex justify-center items-center gap-1 h-6"
            >
              <MdLiveTv size={24} />
              Live
            </Link>
          )}
          {auth.claims?.tabletAllowed && (
            <Link
              to={"/tablet/login"}
              className="inline-flex justify-center items-center gap-1 h-6"
            >
              <MdTablet size={24} />
              Tablet
            </Link>
          )}
          {auth.claims?.admin && (
            <Link
              to={"/admin"}
              className="inline-flex justify-center items-center gap-1 h-6"
            >
              <MdOutlineShield size={24} />
              Admin
            </Link>
          )}
          {isSubteamCoordinator(auth.claims?.subteams) && (
            <Link
              to={"/admin/Coordination"}
              className="inline-flex justify-center items-center gap-1 h-6"
            >
              <MdOutlineFlightTakeoff size={24} />
              Coordination
            </Link>
          )}
          <Link
            to={"/update"}
            className="inline-flex justify-end items-center gap-1 h-6"
          >
            <MdUpdate size={24} />
            Update
          </Link>
        </>
      )}
      <Link
        to={auth.user ? "account" : "signin"}
        className="inline-flex justify-end items-center gap-1 h-6"
      >
        <MdOutlineAccountCircle size={24} />
        {auth.user ? auth.user.displayName : "Sign In"}
      </Link>
    </nav>
  );
}
