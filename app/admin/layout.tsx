import "./admin.css";
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main id="main" className="admin-shell">
      {children}
    </main>
  );
}
