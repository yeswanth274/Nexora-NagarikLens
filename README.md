<p align="center">
  <strong>See the Problem. Spark the Change.</strong>
</p>

<p align="center">
  An AI-powered smart governance platform connecting citizens and local authorities to report, track, prioritize, and resolve civic issues transparently.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-NagarikLens-blue" alt="Project: NagarikLens">
  <img src="https://img.shields.io/badge/Hackathon-SolveX%202026-purple" alt="Hackathon: SolveX 2026">
  <img src="https://img.shields.io/badge/Category-Smart%20Governance-green" alt="Category: Smart Governance">
  <img src="https://img.shields.io/badge/Status-In%20Development-orange" alt="Status: In Development">
</p>

## 📌 1. Project Overview

NagarikLens is an AI-powered civic issue reporting and management platform designed to make communities smarter, cleaner, and more responsive.

The platform enables citizens to report local infrastructure and public service issues such as potholes, garbage accumulation, water leakage, damaged roads, and broken streetlights using photographs and geographical location details.

Using Artificial Intelligence, NagarikLens analyzes submitted images, identifies issue categories, detects potential duplicate complaints, and calculates priority scores to help authorities manage complaints efficiently.

Our goal is to bridge the communication gap between citizens and local authorities through technology, transparency, and intelligent automation.

## 🚨 2. Problem Statement

Citizens often face difficulties reporting local civic issues and receiving updates about their resolution. Existing reporting processes can suffer from:

- Lack of simple and accessible complaint reporting systems.
- Difficulty identifying the appropriate government department.
- Repeated complaints about the same issue.
- Lack of transparent complaint tracking.
- Difficulty identifying urgent public safety issues.
- Limited communication between citizens and authorities.

These challenges delay issue resolution and reduce public trust in civic management systems.

## 💡 3. Proposed Solution

NagarikLens provides a centralized digital platform that simplifies civic issue reporting and management.

Citizens can upload photographs, provide location details, and submit complaints. The AI engine analyzes the submitted information and assists with classification, duplicate detection, and priority assessment.

Administrators can review complaints, assign them to relevant departments, monitor progress, and update resolution status.

This creates a transparent workflow from complaint submission to final resolution.

## ✨ 4. Key Features

### 🤖 AI-Powered Issue Detection

- Analyzes uploaded complaint images using Gemini AI.
- Identifies civic issues automatically.
- Suggests issue categories and descriptions.
- Estimates issue severity.
- Recommends the appropriate department.

### 📍 Location-Based Reporting

- Allows citizens to report issues with geographical coordinates.
- Uses interactive maps to display reported issues.
- Helps administrators identify affected areas.

### 🔍 Duplicate Complaint Detection

- Identifies potentially repeated complaints.
- Compares issue categories, descriptions, and geographical proximity.
- Helps reduce duplicate administrative work.

### ⚡ Smart Priority Scoring

- Calculates complaint priority using configurable scoring rules.
- Considers severity, safety risk, public impact, and complaint age.
- Helps authorities focus on critical issues first.

### 🗺️ Interactive Issue Map

- Displays reported civic issues.
- Provides category and status filters.
- Shows issue details through interactive map markers.

### 🛠️ Admin Dashboard

- Displays complaint statistics.
- Supports complaint review and assignment.
- Allows administrators to manage complaint statuses.
- Provides visibility into priority issues.

### 📊 Transparent Complaint Tracking

- Allows citizens to track submitted complaints.
- Displays complaint status history.
- Supports resolution updates and evidence uploads.

## 🔄 5. System Workflow

1. Citizen registers or logs into NagarikLens.
2. Citizen captures or uploads an image of a civic issue.
3. Citizen provides the issue location and description.
4. Image is uploaded to Cloudinary.
5. Gemini AI analyzes the image and suggests the issue category and severity.
6. Duplicate detection checks for similar nearby complaints.
7. Priority scoring calculates the issue's urgency.
8. Complaint information is stored in MongoDB.
9. Administrators review and assign complaints.
10. Department staff work on the reported issue.
11. Authorities upload resolution evidence and update the status.
12. Citizens track the complaint until resolution.

## 🧰 6. Technology Stack

| Component | Technology |
| --- | --- |
| Frontend | React.js, Vite |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| AI Integration | Google Gemini API |
| Maps | Leaflet, OpenStreetMap |
| Image Storage | Cloudinary |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| Version Control | Git, GitHub |
| Frontend Deployment | Vercel |
| Backend Deployment | Render |

## 🏗️ 7. Project Architecture

```text
NagarikLens/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── public/
│   │   │   ├── citizen/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── App.jsx
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── ai/
│   │   │   ├── duplicates/
│   │   │   └── priority/
│   │   ├── utils/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── docs/
├── .gitignore
└── README.md
```

> **Note:** This represents the planned project structure. Components and services will be added as development progresses.

## 🔐 8. User Roles

| Role | Responsibilities |
| --- | --- |
| Citizen | Report and track civic issues |
| Admin | Review and manage all complaints |
| Department Staff | Manage assigned complaints and update progress |

## 📋 9. Complaint Lifecycle

```text
Submitted
    ↓
Under Review
    ↓
Assigned
    ↓
In Progress
    ↓
Resolved
    ↓
Closed
```

Invalid or rejected complaints can be handled through a separate status with an explanation.

## ⚙️ 10. Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS)
- npm
- Git
- MongoDB Atlas account
- Google Gemini API key
- Cloudinary account

### Step 1: Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd NagarikLens
```

### Step 2: Setup Frontend

```bash
cd client
npm install
npm run dev
```

Frontend runs at:

```text
http://localhost:5173
```

### Step 3: Setup Backend

Open another terminal:

```bash
cd server
npm install
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the `server` folder:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secure_random_secret

GEMINI_API_KEY=your_gemini_api_key

CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

> **Important:** Never push your `.env` file, API keys, database credentials, or secrets to GitHub.

## 🧪 11. Planned API Structure

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a citizen |
| `POST` | `/api/auth/login` | Authenticate a user |
| `GET` | `/api/auth/me` | Get current user |
| `POST` | `/api/complaints` | Submit a complaint |
| `GET` | `/api/complaints` | Retrieve complaints |
| `GET` | `/api/complaints/mine` | Get citizen complaints |
| `GET` | `/api/complaints/:id` | Get complaint details |
| `POST` | `/api/ai/analyze` | Analyze complaint images |
| `GET` | `/api/map/issues` | Retrieve map issues |
| `GET` | `/api/admin/dashboard` | Retrieve admin statistics |
| `PATCH` | `/api/admin/complaints/:id/assign` | Assign complaints |
| `PATCH` | `/api/admin/complaints/:id/status` | Update complaint status |
| `GET` | `/api/notifications` | Retrieve notifications |

> These endpoints describe the planned API. They should not be considered implemented until development and testing are complete.

## 📅 12. Development Roadmap

- [x] Project idea and problem identification
- [x] Technology stack selection
- [x] Initial system architecture
- [ ] Frontend and backend initialization
- [ ] Professional landing page
- [ ] User authentication and authorization
- [ ] Citizen dashboard
- [ ] Complaint reporting system
- [ ] Cloudinary image uploads
- [ ] Gemini AI integration
- [ ] Duplicate complaint detection
- [ ] Smart priority scoring
- [ ] Interactive issue map
- [ ] Admin dashboard
- [ ] Complaint tracking and notifications
- [ ] Testing and bug fixing
- [ ] Production deployment

## 👥 13. Team Nexora

**Hackathon:** SolveX 2026  
**Project:** NagarikLens  
**Category:** AI for Smart Governance

| Team Member | Responsibility |
| --- | --- |
| Member 1 | Frontend Development |
| Member 2 | Backend Development |
| Member 3 | AI Integration and Maps |

## 🌍 14. Expected Impact

NagarikLens aims to:

- Simplify civic issue reporting.
- Reduce duplicate complaints.
- Improve identification of critical public issues.
- Support efficient complaint management.
- Increase transparency in complaint resolution.
- Encourage citizen participation in community development.
- Promote smarter and more responsive communities.

## 🚀 15. Future Enhancements

- Multilingual complaint reporting.
- Voice-based complaint submission.
- Real-time notifications.
- Advanced image similarity detection.
- Department performance analytics.
- Heatmaps for identifying civic issue hotspots.
- Public feedback and satisfaction ratings.
- Integration with official municipal complaint systems.

## 🏆 16. Hackathon Information

| | |
| --- | --- |
| Event | SolveX Hackathon 2026 |
| Team | Nexora |
| Project | NagarikLens |
| Category | AI for Smart Governance |
| Tagline | See the Problem. Spark the Change. |

<p align="center">
  <strong>Built with ❤️ by Team Nexora</strong>
  <br>
  <em>Making communities smarter, cleaner, and more responsive through AI.</em>
</p>
