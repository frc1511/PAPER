import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import { USD } from "../lib/unifiedStaticData";
import BigNumpad from "./BigNumpad";
import { TabletContext } from "./TabletContext";

export default function TabletLogin() {
  const navigate = useNavigate();

  const [problems, setProblems] = useState<string>();
  const tabletState = useContext(TabletContext);

  function login(enteredSID: number) {
    if (!enteredSID) return setProblems("Enter a number please");
    const SINNCT_Data = Object.entries(USD.SINNCT).find(
      ([SID, _]) => Number(SID) === enteredSID,
    );
    if (!SINNCT_Data) return setProblems("No account found");
    tabletState.setSID(Number(SINNCT_Data[0]));
    tabletState.setUsername(SINNCT_Data[1]);
    navigate("/tablet/home");
  }

  return (
    <div className="flex items-center justify-center h-full w-full">
      <div className="p-5 flex flex-col lg:flex-row justify-between items-center lg:mx-16 lg:h-full lg:w-full xl:mx-32">
        <div>
          <h1 className="text-7xl font-bold mb-3">Quick Login</h1>
          <p className="text-3xl text-gray-500 mb-3">
            Please enter your student code
          </p>
          {problems && (
            <p className="bg-red-500 rounded-full py-4 px-5 mb-3 text-xl">
              {problems}
            </p>
          )}
        </div>
        <BigNumpad defaultNumber={0} onSubmit={login} />
      </div>
    </div>
  );
}
