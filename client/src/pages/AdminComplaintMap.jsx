
import { useCallback, useEffect, useMemo, useState } from "react";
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
  Search,
  X,
  Activity,
  ShieldCheck,
  Navigation,
  Layers3,
  MapPinned,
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
  if (Number(score) >= 80) return "#dc2626";
  if (Number(score) >= 60) return "#ea580c";
  if (Number(score) >= 40) return "#ca8a04";
  return "#2563eb";
}

function createMarkerIcon(score) {
  const color = getMarkerColor(score);

  return L.divIcon({
    className: "nagariklens-map-marker",
    html: `
      <div style="
        width: 27px;
        height: 27px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50%;
        box-shadow: 0 3px 12px rgba(15,23,42,0.35);
      "></div>
    `,
    iconSize: [27, 27],
    iconAnchor: [13, 13],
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

    if (!positions.length) return;

    if (positions.length === 1) {
      map.setView(positions[0], 15);
      return;
    }

    map.fitBounds(L.latLngBounds(positions), {
      padding: [45, 45],
      maxZoom: 15,
    });
  }, [complaints, map]);

  return null;
}

function PriorityLegend() {
  const items = [
    { label: "Critical", range: "80–100", color: "#dc2626" },
    { label: "High", range: "60–79", color: "#ea580c" },
    { label: "Medium", range: "40–59", color: "#ca8a04" },
    { label: "Low", range: "0–39", color: "#2563eb" },
  ];

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-3">
      {items.map((item) => (
        <div key={item.label} className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full ring-4 ring-slate-100"
            style={{ backgroundColor: item.color }}
          />
          <span className="text-xs font-semibold text-slate-600">
            {item.label}
            <span className="ml-1 font-normal text-slate-400">
              ({item.range})
            </span>
          </span>
        </div>
      ))}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  const styles = {
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    red: "bg-red-50 text-red-700",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        <div className={`rounded-xl p-2.5 ${styles[color]}`}>
          <Icon size={20} />
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default function AdminComplaintMap() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [search, setSearch] = useState("");

  const loadComplaints = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    loadComplaints();
  }, [loadComplaints]);

  const filteredComplaints = useMemo(() => {
    const query = search.trim().toLowerCase();

    return complaints.filter((complaint) => {
      const matchesStatus =
        !statusFilter || complaint.status === statusFilter;

      const matchesCategory =
        !categoryFilter || complaint.category === categoryFilter;

      const searchableText = [
        complaint.title,
        complaint.complaintId,
        complaint.location?.address,
        complaint.category,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !query || searchableText.includes(query);

      return matchesStatus && matchesCategory && matchesSearch;
    });
  }, [complaints, statusFilter, categoryFilter, search]);

  const validComplaints = useMemo(
    () => filteredComplaints.filter(getCoordinates),
    [filteredComplaints]
  );

  const highPriorityCount = complaints.filter(
    (complaint) => Number(complaint.priorityScore) >= 60
  ).length;

  const clearFilters = () => {
    setStatusFilter("");
    setCategoryFilter("");
    setSearch("");
  };

  const hasFilters = Boolean(
    statusFilter || categoryFilter || search
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Header */}
      <header className="sticky top-0 z-[1000] border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-700 p-2.5 text-white shadow-lg shadow-emerald-700/20">
              <MapPinned size={24} />
            </div>

            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
                Nagarik<span className="text-emerald-700">Lens</span>
              </h1>
              <p className="text-xs font-medium text-slate-500">
                Smart Governance Platform
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadComplaints}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <Link
              to="/admin"
              className="flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-700/20 transition hover:bg-emerald-800"
            >
              <ArrowLeft size={16} />
              <span className="hidden sm:inline">Dashboard</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-6 lg:px-8">
        {/* Page heading */}
        <section className="mb-7">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-[0.15em] text-emerald-700">
            <ShieldCheck size={16} />
            Administration / Live Monitoring
          </div>

          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                Civic Issue Map
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                Monitor reported civic issues across their actual GPS
                locations. Explore complaint details and identify
                high-priority areas.
              </p>
            </div>

            <div className="flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Complaint monitoring
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatCard
            icon={Activity}
            label="Total Reports"
            value={complaints.length}
            color="emerald"
          />
          <StatCard
            icon={MapPin}
            label="Displayed on Map"
            value={validComplaints.length}
            color="blue"
          />
          <StatCard
            icon={AlertTriangle}
            label="High / Critical Priority"
            value={highPriorityCount}
            color="red"
          />
        </section>

        {/* Error */}
        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertTriangle className="mt-0.5 shrink-0" size={20} />
            <div>
              <p className="font-bold">Unable to load map data</p>
              <p className="mt-1">{error}</p>
              <button
                onClick={loadComplaints}
                className="mt-2 font-bold underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                <Filter size={18} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  Explore complaints
                </h3>
                <p className="text-xs text-slate-500">
                  Search and filter the mapped reports
                </p>
              </div>
            </div>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-900"
              >
                <X size={14} />
                Clear filters
              </button>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search title, ID or address..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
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
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Priority indicator
            </p>
            <PriorityLegend />
          </div>
        </section>

        {/* Map */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-700">
                <Navigation size={20} />
              </div>
              <div>
                <h3 className="font-bold text-slate-900">
                  Geographic overview
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Select a marker to inspect its complaint details
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm font-bold text-emerald-700">
              <Layers3 size={17} />
              {validComplaints.length} mapped location(s)
            </div>
          </div>

          {loading && complaints.length === 0 ? (
            <div className="flex h-[450px] flex-col items-center justify-center text-slate-500">
              <RefreshCw
                className="mb-4 animate-spin text-emerald-600"
                size={30}
              />
              <p className="font-semibold">Loading complaint locations...</p>
              <p className="mt-1 text-xs">
                Retrieving available GPS reports
              </p>
            </div>
          ) : validComplaints.length === 0 ? (
            <div className="flex h-[400px] flex-col items-center justify-center px-5 text-center">
              <div className="rounded-2xl bg-slate-100 p-5 text-slate-400">
                <MapPin size={35} />
              </div>
              <h4 className="mt-4 font-bold text-slate-800">
                No complaint locations found
              </h4>
              <p className="mt-2 max-w-sm text-sm text-slate-500">
                No reports match your current search and filters, or
                the available reports do not have valid GPS coordinates.
              </p>
              {hasFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
                >
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className="relative h-[480px] w-full sm:h-[600px] lg:h-[680px]">
              {loading && (
                <div className="absolute right-4 top-4 z-[500] flex items-center gap-2 rounded-full bg-white px-3 py-2 text-xs font-bold text-emerald-700 shadow-lg">
                  <RefreshCw size={14} className="animate-spin" />
                  Updating...
                </div>
              )}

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
                              alt={complaint.title || "Complaint"}
                              className="mb-3 h-32 w-full rounded-lg object-cover"
                            />
                          )}

                          <h3 className="font-bold text-slate-900">
                            {complaint.title || "Untitled complaint"}
                          </h3>

                          <p className="mt-1 text-xs font-semibold text-emerald-700">
                            {complaint.complaintId || "ID unavailable"}
                          </p>

                          <div className="mt-3 space-y-2 text-sm">
                            <p>
                              <strong>Category:</strong>{" "}
                              {complaint.category || "Not specified"}
                            </p>
                            <p>
                              <strong>Status:</strong>{" "}
                              {complaint.status || "Not specified"}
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

        <p className="mt-5 text-center text-xs text-slate-400">
          NagarikLens · Smart Governance · Map data © OpenStreetMap contributors
        </p>
      </main>
    </div>
  );
}
