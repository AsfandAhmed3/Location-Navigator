# GeoSentinel — Advanced IP & GPS Geolocation Tracking and Cybersecurity Analysis Platform

An educational MERN stack cybersecurity research and awareness platform demonstrating the technical and privacy differences between **IP-derived approximate geolocation** and **explicitly consented HTML5 GPS geolocation**.

## Key Features

- **Admin Authentication**: Initial one-time administrator setup, bcrypt password hashing, JWT authentication, and protected dashboard routes.
- **Unique Tracking-Link Generator**: Create campaign-named tracking links, copy URLs, enable/disable links, and inspect visit history.
- **Secure IP & Network Intelligence**:
  - Proxy-safe IPv4/IPv6 detection (`trust proxy`, never blindly trusting arbitrary forwarded headers).
  - IPinfo + fallback geolocation (Country, Region, City, Postal Code, Approximate Lat/Lon, Timezone, ISP, Organization, ASN).
  - VPN, Proxy, Tor exit node, and Hosting/Datacenter detection (`Detected` / `Not detected` / `Unknown`).
- **Ethical, Consent-First GPS Collection**:
  - Uses `navigator.geolocation.getCurrentPosition()` **only** after the visitor explicitly clicks **Allow Location Sharing**.
  - Handles all browser states: granted, denied, unavailable, timeout, unsupported, HTTPS requirement, and low-accuracy warnings.
  - Never creates a `GPSRecord` when permission is denied or unavailable.
- **TikTok-Inspired Mobile-First Visitor Experience (`PulseClip`)**:
  - Full-screen `100dvh` vertical snap-scrolling 9:16 video feed with original branding.
  - Bottom navigation bar (`Home`, `Discover`, `Upload`, `Inbox`, `Profile`), right-side interaction panel, play/pause, mute/unmute, and automatic canvas fallback.
  - Transparent, non-disguised GPS consent card.
- **Cybersecurity Admin Dashboard**:
  - 10 dedicated sections: Overview, Generate Links, Active Links, Visitor Records, IP Intelligence, GPS Records, Interactive Leaflet/OpenStreetMap Map, VPN & Proxy Analysis, Recharts Analytics, and Settings (with data retention & purge controls).

## Project Structure

```text
├── backend/
│   ├── src/
│   │   ├── config/          # Environment & MongoDB connection
│   │   ├── controllers/     # Auth, Links, Public Tracking, Analytics
│   │   ├── middleware/      # JWT auth, Helmet/CORS/Rate-Limit/Sanitize, Validation
│   │   ├── models/          # Admin, TrackingLink, Visit, GPSRecord
│   │   ├── routes/          # Express API routes
│   │   ├── services/        # IP detection, IP intelligence, UA parser
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/               # Node test + Supertest integration suite
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # CyberMap, StatusBadges, ProtectedRoute, Visitor widgets
│   │   ├── context/         # AuthContext
│   │   ├── layouts/         # AdminLayout
│   │   ├── pages/
│   │   │   ├── admin/       # Login + 10 dashboard pages
│   │   │   └── visitor/     # TrackFeedPage, VisitorInfoPage, GpsConsentPage
│   │   └── services/        # Axios API client
│   ├── netlify.toml
│   └── .env.example
└── render.yaml
```

## Local Development

1. **Backend**:
   ```bash
   cd backend
   cp .env.example .env
   # Set MONGODB_URI or set USE_IN_MEMORY_DB=true for instant local testing
   npm install
   npm run dev
   ```
2. **Frontend**:
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
3. Open `http://localhost:5173/login` to complete initial administrator registration.

## Testing

```bash
cd backend
npm test
```

## Deployment

- **Database**: Create a MongoDB Atlas cluster and copy the connection string into `MONGODB_URI`.
- **Backend (Render)**: Deploy using `render.yaml` (root directory `backend`). Set `MONGODB_URI`, `CORS_ORIGIN` (your Netlify URL), `JWT_SECRET`, and optional `IPINFO_TOKEN` / `VPNAPI_KEY`.
- **Frontend (Netlify)**: Deploy `frontend/` with build command `npm run build` and publish directory `dist`. Set `VITE_API_URL=https://<your-render-service>.onrender.com/api`. `netlify.toml` handles SPA routing and security headers.
