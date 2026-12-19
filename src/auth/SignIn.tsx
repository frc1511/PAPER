import { GitHubSignInButton } from "@firebase-oss/ui-react";
import { useContext, useEffect } from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "./AuthWrapper";

export default function SignIn() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.user) {
      navigate("/account");
    }
  }, [auth.user, navigate]);

  return (
    <div className="flex-1 p-5 w-full h-full">
      <div className="flex justify-center flex-col items-center w-full h-full">
        <div className="flex flex-col">
          <h2 className="text-3xl font-bold tracking-wide mb-3">Sign In</h2>
          <div className="inline-flex">
            <GitHubSignInButton
              onSignIn={(user) => {
                auth.setUser(user.user);
                navigate("/account");
              }}
              themed
            />
          </div>
          <small className="text-gray-500 mt-1">
            PAPER only supports GitHub for authentication at this time
          </small>
        </div>
      </div>
    </div>
  );
}
