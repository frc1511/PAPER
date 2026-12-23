import { createContext, type ReactNode, useState } from "react";
import { useNavigate } from "react-router";

type ContextType = {
  SID?: number;
  setSID: (SID?: number) => void;
  username?: string;
  setUsername: (username?: string) => void;
  logout: () => void;
};

const providerlessContext: ContextType = {
  setSID: () => {},
  setUsername: () => {},
  logout: () => {},
};

export const TabletContext = createContext(providerlessContext);

export function TabletContextProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();

  const [SID, setSID] = useState<number>();
  const [username, setUsername] = useState<string>();

  function logout() {
    setSID(undefined);
    setUsername(undefined);
    setSID(undefined);
    navigate("/tablet/login");
  }

  return (
    <TabletContext
      value={{
        SID: SID,
        setSID: setSID,
        username: username,
        setUsername: setUsername,
        logout: logout,
      }}
    >
      {children}
    </TabletContext>
  );
}
