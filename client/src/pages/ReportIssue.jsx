
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  MapPin,
  UploadCloud,
  CheckCircle2,
  ShieldCheck,
  FileImage,
  X,
  Trash2,
  LocateFixed,
  AlertCircle,
  LoaderCircle,
  ClipboardCheck,
  Sparkles,
  ArrowRight,
} from "lucide-react";

const INITIAL_FORM = {
  title: "",
  description: "",
  category: "",
  address: "",
  latitude: "",
  longitude: "",
};

const categories = [
  "Pothole",
  "Garbage",
  "Water Leakage",
  "Streetlight",
  "Drainage",
  "Road Damage",
  "Other",
];

export default function ReportIssue() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [locationMessage, setLocationMessage] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    if (!image) {
      setPreview("");
      return;
    }

    const imageUrl = URL.createObjectURL(image);
    setPreview(imageUrl);

    return () => URL.revokeObjectURL(imageUrl);
  }, [image]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const selectedImage = e.target.files?.[0];

    if (!selectedImage) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(selectedImage.type)) {
      setError("Please select a JPG, PNG or WEBP image.");
      e.target.value = "";
      return;
    }

    if (selectedImage.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      e.target.value = "";
      return;
    }

    setError("");
    setImage(selectedImage);
  };

  const removeImage = () => {
    setImage(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const captureLocation = () => {
    setError("");
    setLocationMessage("");

    if (!navigator.geolocation) {
      setError("Geolocation is not supported by this browser.");
      return;
    }

    setLocationLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        setForm((previous) => ({
          ...previous,
          latitude: String(latitude),
          longitude: String(longitude),
        }));

        try {
          const params = new URLSearchParams({
            format: "jsonv2",
            lat: String(latitude),
            lon: String(longitude),
            zoom: "18",
            addressdetails: "1",
            "accept-language": "en",
          });

          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?${params.toString()}`
          );

          if (!response.ok) {
            throw new Error("Address lookup failed.");
          }

          const data = await response.json();
          const address = data.address || {};

          const addressParts = [
            address.house_number,
            address.road,
            address.neighbourhood,
            address.suburb,
            address.village,
            address.town,
            address.city,
            address.county,
            address.state,
            address.postcode,
            address.country,
          ].filter(
            (value, index, array) =>
              value && array.indexOf(value) === index
          );

          const readableAddress =
            addressParts.length > 0
              ? addressParts.join(", ")
              : data.display_name;

          if (!readableAddress) {
            throw new Error(
              "No address found for these coordinates."
            );
          }

          setForm((previous) => ({
            ...previous,
            address: readableAddress,
          }));

          setLocationMessage(
            "Your location address was captured successfully."
          );
        } catch (lookupError) {
          console.error("Address lookup error:", lookupError);

          setLocationMessage(
            "GPS captured. Please enter the street address manually."
          );
        } finally {
          setLocationLoading(false);
        }
      },
      (geoError) => {
        const messages = {
          1: "Location permission was denied. Allow location access in your browser.",
          2: "Your current location is unavailable. Try again.",
          3: "Location request timed out. Please try again.",
        };

        setError(
          messages[geoError.code] ||
            "Unable to capture your location."
        );

        setLocationLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 0,
      }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess(null);

    if (!form.latitude || !form.longitude) {
      setError("Please capture your GPS location first.");
      return;
    }

    if (!form.address.trim()) {
      setError("Please enter the issue address.");
      return;
    }

    if (!image) {
      setError("Please upload a photograph of the issue.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const formData = new FormData();

    Object.entries(form).forEach(([key, value]) => {
      formData.append(key, value);
    });

    formData.append("image", image);

    setSubmitting(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/complaints",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Complaint submission failed."
        );
      }

      setSuccess(data.complaint);

      setForm(INITIAL_FORM);
      setImage(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(
        err.message || "Unable to submit your complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Successful submission screen
  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] px-5 py-12">
        <div className="w-full max-w-xl rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-xl shadow-emerald-950/5 sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 size={46} />
          </div>

          <span className="mt-7 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold tracking-wider text-emerald-800">
            <Sparkles size={14} />
            SUBMISSION SUCCESSFUL
          </span>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Complaint Submitted!
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-500">
            Thank you for taking the initiative to improve your
            community. Your complaint has been successfully recorded.
          </p>

          <div className="mt-8 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-6 text-left">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
              <ClipboardCheck size={18} />
              Your Complaint ID
            </div>

            <p className="mt-3 break-all text-lg font-bold tracking-wide text-slate-900">
              {success.complaintId || success._id}
            </p>

            <p className="mt-2 text-xs leading-6 text-slate-500">
              Keep this unique ID for future reference.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              onClick={() => navigate("/dashboard")}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              Go to Dashboard
              <ArrowRight size={17} />
            </button>

            <button
              onClick={() => setSuccess(null)}
              className="rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Report Another Issue
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white">
              <ShieldCheck size={24} />
            </span>

            <span className="text-xl font-extrabold tracking-tight">
              Nagarik<span className="text-emerald-700">Lens</span>
            </span>
          </Link>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">Dashboard</span>
            <span className="sm:hidden">Back</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 lg:py-14">
        {/* Heading */}
        <div className="mb-9">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold tracking-[0.15em] text-emerald-800">
            <Sparkles size={14} />
            CITIZEN REPORTING
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            Report a Civic Issue
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-500 sm:text-base">
            Help your community by reporting problems that need
            attention. Provide accurate details and a photograph
            so authorities can review your complaint.
          </p>
        </div>

        {/* Information strip */}
        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: Camera,
              title: "Add a photograph",
              description: "Show the reported issue clearly.",
            },
            {
              icon: LocateFixed,
              title: "Capture location",
              description: "Help authorities find the issue.",
            },
            {
              icon: ShieldCheck,
              title: "Track progress",
              description: "Follow your complaint status.",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Icon size={21} />
                </div>

                <div>
                  <p className="text-sm font-bold text-slate-800">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_12px_45px_rgba(15,23,42,0.045)]"
        >
          <div className="border-b border-slate-100 px-6 py-6 sm:px-9">
            <h2 className="text-xl font-bold text-slate-900">
              Complaint Details
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Complete the required fields below.
            </p>
          </div>

          <div className="space-y-9 px-6 py-8 sm:px-9">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Issue information */}
            <section>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <FileImage size={19} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Issue Information
                  </h3>
                  <p className="text-xs text-slate-500">
                    Describe the problem you noticed.
                  </p>
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="title"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Issue Title <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="title"
                    name="title"
                    value={form.title}
                    onChange={handleChange}
                    placeholder="Example: Large pothole near main road"
                    maxLength={120}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="category"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Issue Category <span className="text-red-500">*</span>
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm text-slate-700 outline-none transition-all focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  >
                    <option value="">Select issue category</option>

                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label
                      htmlFor="description"
                      className="text-sm font-semibold text-slate-700"
                    >
                      Description <span className="text-red-500">*</span>
                    </label>

                    <span className="text-xs text-slate-400">
                      {form.description.length}/2000
                    </span>
                  </div>

                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Describe the problem, its location and how it affects people..."
                    rows={5}
                    maxLength={2000}
                    required
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-7 text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-slate-100" />

            {/* Image upload */}
            <section>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Camera size={19} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Issue Photograph
                  </h3>
                  <p className="text-xs text-slate-500">
                    Upload a clear image of the civic issue.
                  </p>
                </div>
              </div>

              {!preview ? (
                <label className="group flex min-h-[220px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-9 text-center transition-all hover:border-emerald-400 hover:bg-emerald-50/50">
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-700 shadow-sm transition-transform group-hover:-translate-y-1">
                    <UploadCloud size={29} />
                  </div>

                  <span className="text-base font-bold text-slate-800">
                    Click to upload an image
                  </span>

                  <span className="mt-2 text-sm text-slate-500">
                    Choose a photograph from your device
                  </span>

                  <span className="mt-4 rounded-lg bg-white px-3 py-2 text-xs font-medium text-slate-500 shadow-sm">
                    JPG, PNG or WEBP · Maximum 5 MB
                  </span>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-emerald-50/40">
                  <div className="flex items-center justify-between gap-3 border-b border-emerald-100 px-4 py-3">
                    <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-emerald-800">
                      <CheckCircle2 size={18} className="shrink-0" />
                      <span className="truncate">Image selected</span>
                    </div>

                    <button
                      type="button"
                      onClick={removeImage}
                      className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Remove
                    </button>
                  </div>

                  <div className="p-4">
                    <img
                      src={preview}
                      alt="Selected civic issue"
                      className="max-h-[360px] w-full rounded-xl object-contain"
                    />

                    <p className="mt-3 truncate text-xs text-slate-500">
                      {image?.name}
                    </p>
                  </div>
                </div>
              )}
            </section>

            <div className="border-t border-slate-100" />

            {/* Location */}
            <section>
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <MapPin size={19} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Issue Location
                  </h3>
                  <p className="text-xs text-slate-500">
                    Provide the location where the problem exists.
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <button
                  type="button"
                  onClick={captureLocation}
                  disabled={locationLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-sm font-bold text-emerald-800 transition-all hover:border-emerald-400 hover:bg-emerald-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {locationLoading ? (
                    <LoaderCircle size={19} className="animate-spin" />
                  ) : (
                    <LocateFixed size={19} />
                  )}

                  {locationLoading
                    ? "Finding your address..."
                    : "Use My Current Location"}
                </button>

                {locationMessage && (
                  <div
                    role="status"
                    className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-sm text-emerald-800"
                  >
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
                    {locationMessage}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="address"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full Issue Address <span className="text-red-500">*</span>
                  </label>

                  <textarea
                    id="address"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter the street, area, city and other location details..."
                    rows={3}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm leading-6 text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  />
                </div>

                {form.latitude && form.longitude && (
                  <div className="flex flex-col gap-2 rounded-xl border border-emerald-100 bg-emerald-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800">
                      <MapPin size={17} />
                      GPS Coordinates Captured
                    </div>

                    <span className="text-xs font-medium tabular-nums text-slate-600">
                      {Number(form.latitude).toFixed(5)},{" "}
                      {Number(form.longitude).toFixed(5)}
                    </span>
                  </div>
                )}

                <p className="text-xs leading-6 text-slate-400">
                  Address lookup powered by OpenStreetMap contributors.
                  GPS coordinates are captured only after you grant
                  browser location permission. Address accuracy depends
                  on available map data and GPS accuracy.
                </p>
              </div>
            </section>
          </div>

          {/* Submit */}
          <div className="border-t border-slate-100 bg-slate-50/80 px-6 py-6 sm:px-9">
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <ShieldCheck
                  size={21}
                  className="mt-0.5 shrink-0 text-emerald-700"
                />

                <p className="max-w-sm text-xs leading-6 text-slate-500">
                  Please ensure the information and location are accurate
                  before submitting your complaint.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || locationLoading}
                className="inline-flex min-w-[220px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-7 py-4 text-sm font-bold text-white shadow-lg shadow-emerald-900/10 transition-all hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Submitting Complaint...
                  </>
                ) : (
                  <>
                    Submit Complaint
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        <div className="mt-7 text-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-emerald-700"
          >
            <ArrowLeft size={16} />
            Return to Citizen Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}
