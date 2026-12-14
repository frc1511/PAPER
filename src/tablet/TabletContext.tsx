import { collection } from "firebase/firestore";
import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { useNavigate } from "react-router";
import { AuthContext } from "../auth/AuthWrapper";
import { FeedManager } from "../lib/feedManager";
import { db } from "../lib/networking/firebase";

type ContextType = {
  SID?: number;
  setSID: (SID?: number) => void;
  username?: string;
  setUsername: (username?: string) => void;
  lastInteraction?: Date;
  setLastInteraction: (lastInteraction?: Date) => void;
  logout: () => void;
};

const providerlessContext: ContextType = {
  setSID: () => {},
  setUsername: () => {},
  setLastInteraction: () => {},
  logout: () => {},
};

export const TabletContext = createContext(providerlessContext);

export function TabletContextProvider({ children }: { children: ReactNode }) {
  const feedManager = useContext(FeedManager);
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  const [SID, setSID] = useState<number>();
  const [username, setUsername] = useState<string>();
  const [lastInteraction, setLastInteraction] = useState<Date>();

  function logout() {
    setSID(undefined);
    setUsername(undefined);
    setSID(undefined);
    setLastInteraction(undefined);
    navigate("/tablet/login");
  }

  useEffect(() => {
    if (
      auth.user &&
      auth.claims?.feedAllow &&
      auth.claims?.verified &&
      auth.isAllowedThisDevice
    ) {
      if (!db) throw ReferenceError("Firebase DB is undefined");

      (async () => {
        feedManager.acquireFeed({
          feedID: "allParts",
          name: "All Parts",
          hookFeed: false,
          collectionRef: collection(db, "/parts"),
          position: {},
        });
      })();
    }
  }, [auth, feedManager.acquireFeed]);

  return (
    <TabletContext
      value={{
        SID: SID,
        setSID: setSID,
        username: username,
        setUsername: setUsername,
        lastInteraction: lastInteraction,
        setLastInteraction: setLastInteraction,
        logout: logout,
      }}
    >
      {children}
    </TabletContext>
  );
}
