import { useContext } from "react";
import { Link, Outlet } from "react-router";
import { AuthContext } from "./AuthWrapper";
import AwaitingVerification from "./AwaitingVerification";

export default function AuthGate() {
  const auth = useContext(AuthContext);

  if (auth.user) {
    if (auth.claims?.verified) return <Outlet />;
    else return <AwaitingVerification />;
  }

  return (
    <div className="flex-1 h-full flex items-center justify-center">
      <div className="flex gap-1">
        <h1 className="text-6xl font-bold tracking-wider -mt-1">401</h1>
        <div className="flex flex-col justify-between items-end">
          <Link to={"/signin"} className="text-gray-400 hover:text-blue-500">
            Sign In &gt;
          </Link>
          <h2 className="text-xl inline-block align-bottom">Unauthorized</h2>
        </div>
      </div>
    </div>
  );
}
