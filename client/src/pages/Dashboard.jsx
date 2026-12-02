
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import {
  LogOut,
  ShieldCheck,
  PlusCircle,
  ArrowRight,
} from "lucide-react";
import MyComplaints from "../components/MyComplaints";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <Link to="/dashboard" className="dashboard-brand">
          <ShieldCheck size={27} />
          <h2>
            Nagarik<span>Lens</span>
          </h2>
        </Link>

        <button onClick={handleLogout}>
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-welcome">
          <div>
            <span className="dashboard-eyebrow">
              CITIZEN DASHBOARD
            </span>

            <h1>Welcome, {user?.name || "Citizen"}! 👋</h1>

            <p>
              Together, let's make our communities cleaner,
              safer, and better.
            </p>
          </div>

          <Link to="/report" className="report-dashboard-button">
            <PlusCircle size={19} />
            Report a New Issue
          </Link>
        </section>

        <MyComplaints />

        <section className="dashboard-card">
          <h3>Make a Difference in Your Community</h3>
          <p>
            Every complaint helps bring attention to a civic
            problem. Keep reporting and help create positive change.
          </p>

          <Link to="/report" className="dashboard-action">
            Report Another Issue
            <ArrowRight size={18} />
          </Link>
        </section>
      </main>
    </div>
  );
}
