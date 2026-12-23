import { useState } from "react";
import RefreshStatusButton from "./RefreshStatusButton";

export default function AwaitingVerification() {
  const [_working, _setWorking] = useState(false);

  return (
    <div className="flex-1 p-5 w-full h-full">
      <div className="flex justify-center flex-col items-center w-full h-full">
        <div className="flex flex-col">
          <h2 className="text-3xl font-bold tracking-wide mb-3">
            Awaiting Verification
          </h2>
          <div className="inline-flex">
            <RefreshStatusButton />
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
