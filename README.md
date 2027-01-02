# Forest Hill Tea Dashboard

React frontend for the Forest Hill Tea operations and forecasting system. Authentication and application data go through the Node API; the Python yield forecast service provides predictions.

## Connected Features

- Backend email/password login and session refresh
- Signup requests that remain pending until an admin approves and assigns a role
- Admin approval/rejection queue backed by the Node API
- Dashboard access and permissions enforced by the backend
- Live summary, production, farmer, employee, and sales requests
- CSV reports generated from backend production and sales records
- Yield estimates based on recorded production and the Python forecast API

## Setup

Install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env` for local development if needed. The frontend needs only API URLs; Firebase configuration and Admin credentials stay on the backend.

In production, Vercel rewrites same-origin API paths to the deployed Render services, so Vercel environment variables are not required:

```text
Node API:     /api/v1 -> https://community-project-backend-node.onrender.com/api/v1
Forecast API: /forecast-api/api/v1 -> https://community-project-backend-python.onrender.com/api/v1
```

`vercel.json` also rewrites dashboard paths such as `/dashboard` to the SPA entry point, so direct visits and browser refreshes do not return Vercel 404s. Local `.env` values continue to point to local Node and Python services.

Start the separate backend repository's services:

- Node API: `http://localhost:4000`
- Python forecast API: `http://localhost:8000`

The backend allows both `http://localhost:5173` and `https://frontend-lyart-theta-85.vercel.app`. In each Render service, set `CORS_ORIGIN` to `http://localhost:5173,https://frontend-lyart-theta-85.vercel.app` if overriding the code defaults. Include any additional frontend origins as comma-separated values, then redeploy the Render services.

Start the frontend:

```bash
npm run dev
```

Users can sign in after an administrator has approved their signup request. There is no password-reset flow in this application.

The browser stores the backend-issued tokens in `sessionStorage` for the current tab. API roles are always enforced by the Node service; navigation visibility is only a convenience.

## Checks

```bash
npm test
npm run lint
npm run build
```

## Routes

| Route                              | Page                     |
| ---------------------------------- | ----------------------   |
| `/`                                | Login                    |
| `/signup`                          | Signup request           |
| `/dashboard`                       | Executive dashboard      |
| `/dashboard/production`            | Tea production           |
| `/dashboard/forecasts`             | Yield estimates          |
| `/dashboard/reports`               | Reports                  |
| `/dashboard/sales`                 | Sales and Market         |
| `/dashboard/community`             | Community and Environment|
| `/dashboard/data-entry/production` | Production data entry    |
| `/dashboard/data-entry/farmer`     | Farmer data entry        |
| `/dashboard/data-entry/employee`   | Employee data entry      |
| `/dashboard/data-entry/sales`      | Sales data entry         |
| `/dashboard/admin/users`           | Admin signup approvals   |


## Folder Structure

```text
src/
├── assets/          # Static assets such as images and icons
├── components/      # Reusable UI components (buttons, forms, tables, cards)
├── layouts/         # Shared page layouts (AuthLayout, DashboardLayout)
├── lib/             # Shared library configurations and client helpers
├── pages/           # Feature-based page views
│   ├── admin/       # Admin user approval and management pages
│   ├── auth/        # Login and signup pages
│   ├── dashboards/  # Executive, production, sales, employment, community, and forecast views
│   ├── data-entry/  # Production, farmer, employee, and sales data entry forms
│   └── reports/     # CSV report generation views
├── services/        # API client configuration and backend/forecast request handlers
└── utils/           # Helper functions (date/currency formatters, validation helpers)
```

## Tech Stack

- Frontend: React, Tailwind CSS
- Backend: Node.js, Express.js
- Database: Firebase/Firestore
- ML & Forecasting: Python
- Deployment: Vercel (Frontend), Render (Backend)
- Testing: Postman (API Testing), Unit Test Cases 

