import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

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
        <h2>Nagarik<span>Lens</span></h2>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <main className="dashboard-content">
        <h1>Welcome, {user?.name}!</h1>
        <p>You are successfully logged in to NagarikLens.</p>

        <div className="dashboard-card">
          <h3>Your civic dashboard</h3>
          <p>
            Soon, you will be able to report issues, track complaints,
            and view updates from your local authorities.
          </p>
        </div>
      </main>
    </div>
  );
}