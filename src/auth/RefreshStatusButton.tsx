import { Button } from "@firebase-oss/ui-react";
import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "./AuthWrapper";

export default function RefreshStatusButton() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const [working, setWorking] = useState(false);

  return (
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
  );
}
