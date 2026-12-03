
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
  History,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  CircleDot,
  UserRound,
  Building2,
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
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "Time unavailable";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getTimelineActorLabel(event, complaint) {
  if (event.role === "admin") return "Admin";

  if (event.role === "department") {
    return complaint.department && complaint.department !== "Unassigned"
      ? complaint.department
      : "Department";
  }

  if (event.role === "citizen") {
    return event.performedByName || "Citizen";
  }

  return "System";
}

function Timeline({ timeline, complaint }) {
  if (!timeline || timeline.length === 0) {
    return (
      <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
        <p className="text-sm text-gray-600">
          No activity history is available for this complaint yet.
        </p>
      </div>
    );
  }

  const sortedTimeline = [...timeline].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  return (
    <div className="mt-5 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
      <h4 className="mb-5 flex items-center gap-2 font-semibold text-gray-900">
        <History size={19} />
        Complaint Activity History
      </h4>

      <div className="relative ml-2">
        {sortedTimeline.map((event, index) => {
          const isLast = index === sortedTimeline.length - 1;

          return (
            <div
              key={event._id || `${event.action}-${index}`}
              className="relative flex gap-4 pb-6 last:pb-0"
            >
              {!isLast && (
                <div className="absolute left-[10px] top-6 h-full w-0.5 bg-gray-300" />
              )}

              <div className="relative z-10 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full bg-white text-green-600 ring-2 ring-green-500">
                {isLast ? (
                  <CircleDot size={19} />
                ) : (
                  <CircleCheck size={19} />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h5 className="font-semibold text-gray-900">
                  {event.action || "Complaint Updated"}
                </h5>

                {event.description && (
                  <p className="mt-1 text-sm leading-6 text-gray-600">
                    {event.description}
                  </p>
                )}

                {event.status && (
                  <span
                    className={`complaint-status ${getStatusClass(
                      event.status
                    )} mt-2 inline-block`}
                  >
                    {event.status}
                  </span>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-500">
                  <span className="flex items-center gap-1">
                    {event.role === "department" ? (
                      <Building2 size={13} />
                    ) : (
                      <UserRound size={13} />
                    )}
                    {getTimelineActorLabel(event, complaint)}
                  </span>

                  <span className="flex items-center gap-1">
                    <Clock size={13} />
                    {formatDateTime(event.createdAt)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 border-t border-gray-200 pt-3 text-xs text-gray-500">
        Current complaint status:{" "}
        <strong className="text-gray-800">
          {complaint.status}
        </strong>
      </div>
    </div>
  );
}

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedComplaints, setExpandedComplaints] = useState([]);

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

  const toggleTimeline = (complaintId) => {
    setExpandedComplaints((previous) =>
      previous.includes(complaintId)
        ? previous.filter((id) => id !== complaintId)
        : [...previous, complaintId]
    );
  };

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
    return (
      <div className="complaints-message">
        Loading your complaints...
      </div>
    );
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
              {complaints.map((complaint) => {
                const isExpanded = expandedComplaints.includes(
                  complaint._id
                );

                return (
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
                          {complaint.location?.address ||
                            "Location unavailable"}
                        </span>
                      </div>

                      <p className="complaint-description">
                        {complaint.description}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          toggleTimeline(complaint._id)
                        }
                        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                      >
                        <History size={17} />

                        {isExpanded
                          ? "Hide Activity History"
                          : "Track Complaint Progress"}

                        {isExpanded ? (
                          <ChevronUp size={17} />
                        ) : (
                          <ChevronDown size={17} />
                        )}
                      </button>

                      {isExpanded && (
                        <Timeline
                          timeline={complaint.timeline}
                          complaint={complaint}
                        />
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
