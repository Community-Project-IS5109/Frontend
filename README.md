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

Copy `.env.example` to `.env` if the backend API uses a different URL. The frontend needs only the API base URLs; all Firebase configuration and Admin credentials stay on the backend.

Start the separate backend repository's services:

- Node API: `http://localhost:4000`
- Python forecast API: `http://localhost:8000`

Set the Node API's CORS origin to the Vite origin, normally `http://localhost:5173`, if it differs from its default.

Start the frontend:

```bash
npm run dev
```

Users can sign in after an administrator has approved their signup request. There is no password-reset flow in this application.

The browser stores the backend-issued tokens in `sessionStorage` for the current tab. API roles are always enforced by the Node service; navigation visibility is only a convenience.

## Checks

```bash
npm run lint
npm run build
```

## Routes

| Route                              | Page                   |
| ---------------------------------- | ---------------------- |
| `/`                                | Login                  |
| `/signup`                          | Signup request         |
| `/dashboard`                       | Executive dashboard    |
| `/dashboard/production`            | Tea production         |
| `/dashboard/forecasts`             | Yield estimates        |
| `/dashboard/reports`               | Reports                |
| `/dashboard/data-entry/production` | Production data entry  |
| `/dashboard/data-entry/farmer`     | Farmer data entry      |
| `/dashboard/data-entry/employee`   | Employee data entry    |
| `/dashboard/data-entry/sales`      | Sales data entry       |
| `/dashboard/admin/users`           | Admin signup approvals |
