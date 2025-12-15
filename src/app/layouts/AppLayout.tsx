import { Outlet, useLocation } from "react-router-dom";
import { Header } from "../../widgets/header/ui/Header";
import { Sidebar } from "../../widgets/sidebar/ui/Sidebar";

export function AppLayout() {
  const { pathname } = useLocation();
  const showSidebar = pathname === "/";

  return (
    <div>
      <Header />

      <div
        style={{
          display: "grid",
          gridTemplateColumns: showSidebar ? "260px 1fr" : "1fr",
          gap: 16,
          padding: 16,
        }}
      >
        {showSidebar && (
          <aside>
            <Sidebar />
          </aside>
        )}

        <main style={{ minWidth: 0 }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
