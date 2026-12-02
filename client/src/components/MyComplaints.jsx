
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  MapPin,
  Calendar,
  PlusCircle,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function getStatusClass(status) {
  switch (status) {
    case "Resolved":
      return "status-resolved";
    case "In Progress":
      return "status-progress";
    case "Under Review":
      return "status-review";
    case "Rejected":
      return "status-rejected";
    default:
      return "status-submitted";
  }
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchComplaints = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in to view your complaints.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/complaints/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load complaints");
        }

        setComplaints(data.complaints || []);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  const total = complaints.length;
  const pending = complaints.filter(
    (item) => ["Submitted", "Under Review"].includes(item.status)
  ).length;
  const inProgress = complaints.filter(
    (item) => item.status === "In Progress"
  ).length;
  const resolved = complaints.filter(
    (item) => item.status === "Resolved"
  ).length;

  if (loading) {
    return <div className="complaints-message">Loading your complaints...</div>;
  }

  return (
    <section className="my-complaints">
      <div className="complaints-heading">
        <div>
          <h2>My Complaints</h2>
          <p>Track the civic issues you have reported.</p>
        </div>

        <Link to="/report" className="complaint-add-button">
          <PlusCircle size={18} />
          Report Issue
        </Link>
      </div>

      {error && <div className="complaints-error">{error}</div>}

      {!error && (
        <>
          <div className="complaint-stat-grid">
            <div className="complaint-stat">
              <FileText />
              <span>Total Reports</span>
              <strong>{total}</strong>
            </div>

            <div className="complaint-stat">
              <Clock />
              <span>Pending</span>
              <strong>{pending}</strong>
            </div>

            <div className="complaint-stat">
              <AlertCircle />
              <span>In Progress</span>
              <strong>{inProgress}</strong>
            </div>

            <div className="complaint-stat">
              <CheckCircle />
              <span>Resolved</span>
              <strong>{resolved}</strong>
            </div>
          </div>

          {complaints.length === 0 ? (
            <div className="complaints-empty">
              <FileText size={42} />
              <h3>No complaints yet</h3>
              <p>Your submitted civic issues will appear here.</p>
              <Link to="/report">Submit your first complaint</Link>
            </div>
          ) : (
            <div className="complaint-list">
              {complaints.map((complaint) => (
                <article
                  className="complaint-item"
                  key={complaint._id}
                >
                  {complaint.imageUrl ? (
                    <img
                      src={complaint.imageUrl}
                      alt={complaint.title}
                      className="complaint-image"
                    />
                  ) : (
                    <div className="complaint-image-placeholder">
                      <FileText size={30} />
                    </div>
                  )}

                  <div className="complaint-info">
                    <div className="complaint-title-row">
                      <h3>{complaint.title}</h3>
                      <span
                        className={`complaint-status ${getStatusClass(
                          complaint.status
                        )}`}
                      >
                        {complaint.status}
                      </span>
                    </div>

                    <p className="complaint-category">
                      {complaint.category}
                    </p>

                    <div className="complaint-meta">
                      <span>
                        <FileText size={15} />
                        {complaint.complaintId || complaint._id}
                      </span>

                      <span>
                        <Calendar size={15} />
                        {formatDate(complaint.createdAt)}
                      </span>

                      <span>
                        <MapPin size={15} />
                        {complaint.location?.address || "Location unavailable"}
                      </span>
                    </div>

                    <p className="complaint-description">
                      {complaint.description}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
