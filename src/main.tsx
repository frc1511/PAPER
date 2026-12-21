import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router";
import "./index.css";
import Home from "./Home";
import LiveFeedGate from "./liveFeed/LiveFeedGate.tsx";
import NavbarWrapper from "./NavbarWrapper";
import "./font.ts";

import { registerSW } from "virtual:pwa-register";
import Admin from "./admin/Admin.tsx";
import AdminCoordination from "./admin/AdminCoordination.tsx";
import AdminCoordinationGate from "./admin/AdminCoordinationGate.tsx";
import AdminCoordinationSubteam from "./admin/AdminCoordinationSubteam.tsx";
import AdminGate from "./admin/AdminGate.tsx";
import DeviceAuth from "./admin/DeviceAuth.tsx";
import SINNCTManagement from "./admin/SINNCT_management.tsx";
import UnifiedStaticDataCreator from "./admin/USD_Creator.tsx";
import AdminWorkload from "./admin/Workload.tsx";
import Account from "./auth/Account.tsx";
import AuthGate from "./auth/AuthGate.tsx";
import AuthWrapper from "./auth/AuthWrapper.tsx";
import SignIn from "./auth/SignIn.tsx";
import ErrorBoundary from "./ErrorBoundry.tsx";
import FullUpdate from "./FullUpdate.tsx";
import { FeedManagerProvider } from "./lib/feedManager.tsx";
import { isValidated } from "./lib/networking/firebase.ts";
import { SDM } from "./lib/sdm.tsx";
import NotFound from "./NotFound.tsx";
import QuickUpdate from "./QuickUpdate.tsx";
import TaskAdder from "./TaskAdder.tsx";
import TabletBrowse from "./tablet/actions/TabletBrowse.tsx";
import TabletClaim from "./tablet/actions/TabletClaim.tsx";
import TabletStatusChange from "./tablet/actions/TabletStatusChange.tsx";
import { TabletGateway } from "./tablet/TabletGateway.tsx";
import TabletHome from "./tablet/TabletHome.tsx";
import TabletLogin from "./tablet/TabletLogin.tsx";
import UnifiedStaticDataUpdater from "./USD_Updater.tsx";

// add this to prompt for a refresh
const updateSW = registerSW({
  onNeedRefresh() {
    if (confirm("New content available. Reload?")) {
      updateSW(true);
    }
  },
});

// AI Disclosure: RouteScopedBoundary component is AI generated
function RouteScopedBoundary({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  // The key remounts the boundary on navigation, clearing a previous error.
  return <ErrorBoundary key={pathname}>{children}</ErrorBoundary>;
}

// biome-ignore lint/style/noNonNullAssertion: index.html defines root, it will always be found
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {isValidated ? (
      <HashRouter>
        <RouteScopedBoundary>
          <AuthWrapper>
            <FeedManagerProvider>
              <SDM>
                <Routes>
                  <Route path="*" element={<NotFound />} />
                  <Route path="/" element={<Home />} />
                  <Route path="/signin" element={<SignIn />} />
                  <Route element={<AuthGate />}>
                    <Route
                      path="admin/Coordination"
                      element={<AdminCoordinationGate />}
                    >
                      <Route path="" element={<AdminCoordination />} />
                      <Route path="Global">
                        <Route
                          path=""
                          element={<Navigate to="/admin/Coordination" />}
                        />
                        <Route path="Intigration" element={<div />} />
                      </Route>
                      <Route path="Subteam">
                        <Route
                          path=""
                          element={<Navigate to="/admin/Coordination" />}
                        />
                        <Route
                          path=":subteamIdStr"
                          element={<AdminCoordinationSubteam />}
                        />
                      </Route>
                    </Route>
                    <Route path="/admin" element={<AdminGate />}>
                      <Route path="" element={<Admin />} />
                      <Route
                        path="Coordination/Global/Workload"
                        element={<AdminWorkload />}
                      />
                      <Route path="SysAdmin">
                        <Route path="" element={<Navigate to="/admin" />} />
                        <Route path="Users">
                          <Route path="" element={<Navigate to="/admin" />} />
                          <Route path="Device_Auth" element={<DeviceAuth />} />
                        </Route>
                        <Route path="Schema_Configuration">
                          <Route path="" element={<Navigate to="/admin" />} />
                          <Route
                            path="USD_Creator"
                            element={<UnifiedStaticDataCreator />}
                          />
                          <Route
                            path="SINNCT_Management"
                            element={<SINNCTManagement />}
                          />
                        </Route>
                      </Route>
                    </Route>
                    <Route element={<NavbarWrapper />}>
                      <Route path="/addTask" element={<TaskAdder />} />
                      <Route path="/account" element={<Account />} />
                      <Route path="/update" element={<QuickUpdate />} />
                      <Route path="/fullUpdate" element={<FullUpdate />} />
                      <Route
                        path="/USD_Patcher"
                        element={<UnifiedStaticDataUpdater />}
                      />
                    </Route>
                    <Route path="/livefeed" element={<LiveFeedGate />} />
                    <Route path="/tablet" element={<TabletGateway />}>
                      <Route path="login" element={<TabletLogin />} />
                      <Route path="home" element={<TabletHome />} />
                      <Route path="actions">
                        <Route path="claim" element={<TabletClaim />} />
                        <Route path="status" element={<TabletStatusChange />} />
                        <Route path="browse" element={<TabletBrowse />} />
                      </Route>
                    </Route>
                  </Route>
                </Routes>
              </SDM>
            </FeedManagerProvider>
          </AuthWrapper>
        </RouteScopedBoundary>
      </HashRouter>
    ) : (
      <h1 className="m-auto text-3xl p-32 leading-8">
        You need to setup firebase to use this project
        <br />
        Contact SGOTI2 on 1511 for more details
        <br />
        <small className="text-base">
          Sorry, I don't want everybody using up my free quota :(
        </small>
        <br />
        <small className="text-xs text-gray-600">
          Remember to reload the vite server if you fixed it
        </small>
      </h1>
    )}
  </StrictMode>,
);
