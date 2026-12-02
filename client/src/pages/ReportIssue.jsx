
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  MapPin,
  Upload,
  CheckCircle,
} from "lucide-react";

export default function ReportIssue() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    address: "",
    latitude: "",
    longitude: "",
  });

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
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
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
          throw new Error("No address found for these coordinates.");
        }

        setForm((previous) => ({
          ...previous,
          address: readableAddress,
        }));

        setLocationMessage(
          "Detailed location address captured successfully."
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
      setError("Please capture your location first.");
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

      setForm({
        title: "",
        description: "",
        category: "",
        address: "",
        latitude: "",
        longitude: "",
      });

      setImage(null);
    } catch (err) {
      setError(
        err.message || "Unable to submit your complaint."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="report-page">
        <div className="report-success">
          <CheckCircle size={64} color="#16a34a" />

          <h1>Complaint Submitted!</h1>

          <p>
            Thank you for helping improve your community.
            Your complaint has been successfully recorded.
          </p>

          <div className="complaint-id">
            <span>Complaint ID</span>
            <strong>
              {success.complaintId || success._id}
            </strong>
          </div>

          <p>Keep this ID to identify your complaint.</p>

          <button
            onClick={() => navigate("/dashboard")}
            className="report-submit"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="report-page">
      <div className="report-container">
        <Link to="/dashboard" className="report-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="report-heading">
          <span className="report-eyebrow">
            CITIZEN REPORTING
          </span>
          <h1>Report a Civic Issue</h1>
          <p>
            Help your community by reporting problems that
            need attention.
          </p>
        </div>

        <form className="report-card" onSubmit={handleSubmit}>
          {error && (
            <div className="report-error">{error}</div>
          )}

          <div className="report-field">
            <label>Issue Title *</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Example: Large pothole near main road"
              maxLength={120}
              required
            />
          </div>

          <div className="report-field">
            <label>Issue Category *</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              required
            >
              <option value="">Select issue category</option>
              <option value="Pothole">Pothole</option>
              <option value="Garbage">Garbage</option>
              <option value="Water Leakage">Water Leakage</option>
              <option value="Streetlight">Streetlight</option>
              <option value="Drainage">Drainage</option>
              <option value="Road Damage">Road Damage</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="report-field">
            <label>Description *</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the problem, its location and how it affects people..."
              rows={5}
              maxLength={2000}
              required
            />
          </div>

          <div className="report-field">
            <label>
              <Camera size={17} />
              Upload Issue Photograph *
            </label>

            <label className="image-upload">
              <Upload size={30} />
              <strong>Choose an image</strong>
              <span>JPG, PNG or WEBP · Maximum 5 MB</span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                hidden
              />
            </label>

            {preview && (
              <div className="image-preview">
                <img
                  src={preview}
                  alt="Selected civic issue"
                />
                <button
                  type="button"
                  onClick={() => setImage(null)}
                >
                  Remove image
                </button>
              </div>
            )}
          </div>

          <div className="report-field">
            <label>
              <MapPin size={17} />
              Issue Location *
            </label>

            <input
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Enter the issue address"
              required
            />

            <button
              type="button"
              className="location-button"
              onClick={captureLocation}
              disabled={locationLoading}
            >
              <MapPin size={18} />
              {locationLoading
                ? "Finding your address..."
                : "Use My Current Location"}
            </button>

            {locationMessage && (
              <p
                className="location-success"
                role="status"
              >
                <CheckCircle size={16} />
                {locationMessage}
              </p>
            )}

            {form.latitude && form.longitude && (
              <div className="location-success">
                <CheckCircle size={16} />
                GPS coordinates
                <span>
                  {Number(form.latitude).toFixed(5)},{" "}
                  {Number(form.longitude).toFixed(5)}
                </span>
              </div>
            )}

            <p className="report-note">
              Address lookup powered by BigDataCloud.
              GPS coordinates are captured only after
              you grant browser location permission.
            </p>
          </div>

          <button
            type="submit"
            className="report-submit"
            disabled={submitting || locationLoading}
          >
            {submitting
              ? "Submitting Complaint..."
              : "Submit Complaint"}
          </button>

          <p className="report-note">
  Address lookup powered by OpenStreetMap contributors.
  Address accuracy depends on available map data and GPS accuracy.
</p>
        </form>
      </div>
    </div>
  );
}
