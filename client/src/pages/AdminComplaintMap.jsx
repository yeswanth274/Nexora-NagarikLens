
import { useEffect, useMemo, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import {
  ArrowLeft,
  MapPin,
  RefreshCw,
  AlertTriangle,
  Filter,
} from "lucide-react";
import { Link } from "react-router-dom";

import API from "../api/axios";
import "leaflet/dist/leaflet.css";

const DEFAULT_CENTER = [14.4426, 79.986];

const STATUSES = [
  "Submitted",
  "Under Review",
  "In Progress",
  "Resolved",
  "Rejected",
];

const CATEGORIES = [
  "Pothole",
  "Garbage",
  "Water Leakage",
  "Streetlight",
  "Drainage",
  "Road Damage",
  "Other",
];

function getMarkerColor(score) {
  if (score >= 80) return "#dc2626";
  if (score >= 60) return "#ea580c";
  if (score >= 40) return "#ca8a04";
  return "#2563eb";
}

function createMarkerIcon(score) {
  const color = getMarkerColor(Number(score) || 0);

  return L.divIcon({
    className: "nagariklens-map-marker",
    html: `
      <div style="
        width: 25px;
        height: 25px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(0,0,0,0.4);
      "></div>
    `,
    iconSize: [25, 25],
    iconAnchor: [12, 12],
  });
}

function getCoordinates(complaint) {
  const coordinates =
    complaint.location?.coordinates?.coordinates;

  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    return null;
  }

  const [longitude, latitude] = coordinates;

  if (
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < -180 ||
    longitude > 180 ||
    latitude < -90 ||
    latitude > 90
  ) {
    return null;
  }

  return [latitude, longitude];
}

function FitMapToMarkers({ complaints }) {
  const map = useMap();

  useEffect(() => {
    const positions = complaints
      .map(getCoordinates)
      .filter(Boolean);

    if (positions.length === 0) return;

    if (positions.length === 1) {
      map.setView(positions[0], 15);
      return;
    }

    const bounds = L.latLngBounds(positions);
    map.fitBounds(bounds, { padding: [45, 45], maxZoom: 15 });
  }, [complaints, map]);

  return null;
}

function PriorityLegend() {
  const items = [
    { label: "Critical (80–100)", color: "#dc2626" },
    { label: "High (60–79)", color: "#ea580c" },
    { label: "Medium (40–59)", color: "#ca8a04" },
    { label: "Low (0–39)", color: "#2563eb" },
  ];

  return (
    <div className="flex flex-wrap gap-4">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-xs text-slate-600">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AdminComplaintMap() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const loadComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("/admin/complaints/map");

      setComplaints(response.data.complaints || []);
    } catch (err) {
      console.error("Complaint map error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load complaint locations. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const matchesStatus =
        !statusFilter || complaint.status === statusFilter;

      const matchesCategory =
        !categoryFilter || complaint.category === categoryFilter;

      return matchesStatus && matchesCategory;
    });
  }, [complaints, statusFilter, categoryFilter]);

  const validComplaints = useMemo(() => {
    return filteredComplaints.filter(getCoordinates);
  }, [filteredComplaints]);

  const highPriorityCount = complaints.filter(
    (complaint) => Number(complaint.priorityScore) >= 60
  ).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2 text-white">
              <MapPin size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">
                NagarikLens
              </h1>
              <p className="text-xs text-slate-500">
                Interactive Complaint Map
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadComplaints}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              to="/admin"
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <ArrowLeft size={16} />
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-6">
          <p className="text-sm font-semibold text-blue-600">
            ADMINISTRATION
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Civic Issue Map
          </h2>

          <p className="mt-2 text-slate-500">
            Explore reported civic issues across their actual GPS locations.
          </p>
        </div>

        <section className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              Total GPS Reports
            </p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {complaints.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              Displayed on Map
            </p>
            <p className="mt-2 text-3xl font-bold text-blue-600">
              {validComplaints.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">
              High / Critical Priority
            </p>
            <p className="mt-2 text-3xl font-bold text-red-600">
              {highPriorityCount}
            </p>
          </div>
        </section>

        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle size={20} />
            {error}
          </div>
        )}

        <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <Filter size={18} className="text-slate-600" />
            <h3 className="font-semibold text-slate-800">
              Filter Complaints
            </h3>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(event) => setCategoryFilter(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <PriorityLegend />
          </div>
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-200 p-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-slate-900">
                Complaint Locations
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Select a marker to view complaint information.
              </p>
            </div>

            <span className="text-sm font-semibold text-blue-600">
              {validComplaints.length} location(s)
            </span>
          </div>

          {loading && complaints.length === 0 ? (
            <div className="flex h-[500px] items-center justify-center text-slate-500">
              <RefreshCw className="mr-2 animate-spin" size={20} />
              Loading complaint locations...
            </div>
          ) : validComplaints.length === 0 ? (
            <div className="flex h-[400px] flex-col items-center justify-center px-5 text-center">
              <MapPin size={40} className="text-slate-300" />
              <h4 className="mt-3 font-semibold text-slate-700">
                No complaint locations found
              </h4>
              <p className="mt-1 text-sm text-slate-500">
                Try changing the filters or refresh the map.
              </p>
            </div>
          ) : (
            <div className="h-[500px] w-full sm:h-[620px]">
              <MapContainer
                center={DEFAULT_CENTER}
                zoom={12}
                scrollWheelZoom
                className="h-full w-full"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                <FitMapToMarkers complaints={validComplaints} />

                {validComplaints.map((complaint) => {
                  const position = getCoordinates(complaint);

                  return (
                    <Marker
                      key={complaint._id}
                      position={position}
                      icon={createMarkerIcon(complaint.priorityScore)}
                    >
                      <Popup>
                        <div className="w-60">
                          {complaint.imageUrl && (
                            <img
                              src={complaint.imageUrl}
                              alt={complaint.title}
                              className="mb-3 h-32 w-full rounded-lg object-cover"
                            />
                          )}

                          <h3 className="font-bold text-slate-900">
                            {complaint.title}
                          </h3>

                          <p className="mt-1 text-xs font-semibold text-blue-600">
                            {complaint.complaintId}
                          </p>

                          <div className="mt-3 space-y-2 text-sm">
                            <p>
                              <strong>Category:</strong>{" "}
                              {complaint.category}
                            </p>
                            <p>
                              <strong>Status:</strong>{" "}
                              {complaint.status}
                            </p>
                            <p>
                              <strong>Priority:</strong>{" "}
                              {complaint.priorityScore ?? 0}/100
                            </p>
                            <p>
                              <strong>Severity:</strong>{" "}
                              {complaint.severity || "Not specified"}
                            </p>
                            <p>
                              <strong>Department:</strong>{" "}
                              {complaint.department || "Unassigned"}
                            </p>
                            <p className="text-xs text-slate-600">
                              <strong>Address:</strong>{" "}
                              {complaint.location?.address || "Not available"}
                            </p>
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
