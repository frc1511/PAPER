import { Button } from "@firebase-oss/ui-react";
import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "./AuthWrapper";

export default function AwaitingVerification() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const [working, setWorking] = useState(false);

  return (
    <div className="flex-1 p-5 w-full h-full">
      <div className="flex justify-center flex-col items-center w-full h-full">
        <div className="flex flex-col">
          <h2 className="text-3xl font-bold tracking-wide mb-3">
            Awaiting Verification
          </h2>
          <div className="inline-flex">
            <Button
              onClick={async () => {
                setWorking(true);
                await new Promise((r) => setTimeout(r, 5000)); // Anti-spam
                if (auth.user) {
                  const token = await auth.user.getIdTokenResult(true);
                  if (token.claims.verified) {
                    await auth.forceDataReload();
                    navigate("/account");
                  }
                  auth.setClaims(token.claims);
                }
                setWorking(false);
              }}
              className="w-fit"
              disabled={working}
            >
              {working ? "Working" : "Refresh Status"}
            </Button>
          </div>
          <small className="text-gray-500 mt-1">
            A PAPER administrator will approve your account manually. Contact
            them to get approved; they have not been notified that you created
            an account.
          </small>
        </div>
      </div>
    </div>
  );
}
