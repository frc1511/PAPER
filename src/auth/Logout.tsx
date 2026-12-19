import { Button } from "@firebase-oss/ui-react";
import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import { Auth, AuthContext } from "./AuthWrapper";

export default function Logout() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const [working, setWorking] = useState(false);

  return (
    <div className="inline-flex">
      <Button
        onClick={() => {
          setWorking(true);
          Auth?.signOut()
            .then(() => {
              auth.setUser(undefined);
            })
            .finally(() => {
              setWorking(false);
              navigate("/");
            });
        }}
        className="w-fit"
        disabled={working}
      >
        {working ? "Working" : "Logout"}
      </Button>
    </div>
  );
}
