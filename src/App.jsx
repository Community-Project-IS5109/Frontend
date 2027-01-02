import { useEffect, useState } from "react";
import { apiRequest, clearSession, getSession, saveSession } from "./lib/api";
import AuthLayout from "./layouts/AuthLayout";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import ExecutiveDashboard from "./pages/dashboards/ExecutiveDashboard";
import CommunityAndEnvironment from "./pages/dashboards/CommunityAndEnvironment";
import FutureEstimates from "./pages/dashboards/FutureEstimates";
import TeaProduction from "./pages/dashboards/TeaProduction";
import Employeement from "./pages/dashboards/Employeement";
import UserAccounts from "./pages/admin/UserAccounts";
import EmployeeEntry from "./pages/data-entry/EmployeeEntry";
import FarmerEntry from "./pages/data-entry/FarmerEntry";
import ProductionEntry from "./pages/data-entry/ProductionEntry";
import SalesEntry from "./pages/data-entry/SalesEntry";
import Reports from "./pages/reports/Reports";
import SalesAndMarkets from "./pages/dashboards/SalesAndMarkets";
import CommunityAndEnvironment from "./pages/dashboards/CommunityAndEnvironment";
import "./App.css";

function App() {
  const path = window.location.pathname;
  const [user, setUser] = useState(() => getSession()?.user ?? null);
  const [authReady, setAuthReady] = useState(() => !getSession());

  useEffect(() => {
    if (!getSession()) return;
    let active = true;
    apiRequest("/auth/me")
      .then((profile) => {
        if (!active) return;
        saveSession({ ...getSession(), user: profile });
        setUser(profile);
      })
      .catch(() => {
        clearSession();
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setAuthReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const dashboardPages = {
    "/dashboard":
      user?.role === "data_entry" ? (
        <ProductionEntry />
      ) : (
        <ExecutiveDashboard />
      ),
    "/dashboard/production": <TeaProduction />,
    "/dashboard/forecasts": <FutureEstimates />,
    "/dashboard/estimates": <FutureEstimates />,
    "/dashboard/reports": <Reports />,
    "/dashboard/community": <CommunityAndEnvironment />,
    "/dashboard/employment": <Employeement />,
    "/dashboard/sales": <SalesAndMarkets />,
    "/dashboard/data-entry/production": <ProductionEntry />,
    "/dashboard/data-entry/farmer": <FarmerEntry />,
    "/dashboard/data-entry/employee": <EmployeeEntry />,
    "/dashboard/data-entry/sales": <SalesEntry />,
    "/dashboard/admin/users": <UserAccounts />,
  };

  if (path.startsWith("/dashboard")) {
    if (!authReady || !user) {
      return (
        <AuthLayout>
          {authReady ? (
            <Login />
          ) : (
            <p role="status">Checking your session...</p>
          )}
        </AuthLayout>
      );
    }

    const forbiddenAdminPage =
      path.startsWith("/dashboard/admin") && user.role !== "admin";
    if (forbiddenAdminPage) {
      return (
        <DashboardLayout user={user}>
          <section className="dashboard-placeholder" role="alert">
            <h1>This page is not available for your role.</h1>
          </section>
        </DashboardLayout>
      );
    }

    return (
      <DashboardLayout user={user}>
        {dashboardPages[path] || <ComingSoonPage />}
      </DashboardLayout>
    );
  }

  const page = path === "/signup" ? <Signup /> : <Login />;

  return <AuthLayout>{page}</AuthLayout>;
}

export default App;

function ComingSoonPage() {
  return (
    <section className="dashboard-placeholder">
      <p className="dashboard-placeholder__eyebrow">Forest Hill Tea</p>
      <h1>This dashboard view is ready for content.</h1>
      <p>
        The route is connected. Add the page design and data here when this
        section is ready.
      </p>
    </section>
  );
}
