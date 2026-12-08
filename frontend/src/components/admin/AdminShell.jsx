import DashboardSidebar from "./DashboardSidebar";

export default function AdminShell({ title, description, children }) {
  return (
    <>
      <style>{`
        .admin-shell-layout {
          min-height: 100vh;
          background: #f8fafc;
          font-size: 14px;
        }

        .admin-shell-main {
          display: grid;
          gap: 0.75rem;
          padding: 0.9rem 1.1rem;
          margin-left: 240px;
          min-height: 100vh;
          box-sizing: border-box;
          min-width: 0;
          zoom: 0.9;
        }

        .admin-shell-content {
          width: 100%;
          max-width: 1180px;
          margin: 0 auto;
          display: grid;
          gap: 0.75rem;
          min-width: 0;
        }

        .admin-shell-header {
          display: grid;
          gap: 0.35rem;
        }

        .admin-shell-title {
          margin: 0;
          color: #0f172a;
          font-size: 1.65rem;
          line-height: 1.2;
        }

        .admin-shell-description {
          margin: 0;
          color: #475569;
          line-height: 1.45;
          font-size: 0.875rem;
        }

        @media (max-width: 1200px) {
          .admin-shell-main {
          padding: 0.75rem 1rem;
          zoom: 0.9;
          }
        }

        @media (max-width: 900px) {
          .admin-shell-main {
            margin-left: 240px;
            padding: 1rem;
          }
        }
      `}</style>
      <div className="admin-shell-layout">
      <DashboardSidebar />
      <main className="admin-shell-main">
        <div className="admin-shell-content">
          <header className="admin-shell-header">
            <h1 className="admin-shell-title">{title}</h1>
            <p className="admin-shell-description">{description}</p>
          </header>
          {children}
        </div>
      </main>
      </div>
    </>
  );
}
