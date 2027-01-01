# Forest Hill Tea Dashboard

React frontend for the Forest Hill Tea operations and forecasting system. It uses Firebase Authentication, the Node API, and the Python yield forecast service in `Community-Project-Backend`.

## Connected Features

- Firebase email/password login, account creation, and password reset
- Dashboard access verified through the Node API's `/api/v1/auth/me` endpoint
- Live dashboard summary and production data-entry requests
- Yield estimates based on recorded production and the Python forecast API

Other report, administration, farmer, employee, and sales screens remain UI prototypes unless noted above.

## Setup

Install dependencies:

```bash
npm install
```

Copy `.env.example` to `.env` and fill in the Firebase **web app** values from Firebase Console. Enable Email/Password sign-in in Firebase Authentication. Never put the Firebase Admin service-account JSON in this frontend or in a `VITE_` variable. The backend's service account stays in the Node API environment.

Start the services from `Community-Project-Backend`:

- Node API: `http://localhost:4000`
- Python forecast API: `http://localhost:8000`

The Node API's Firebase Admin project must match the Firebase web project. Set each backend's CORS origin to the Vite origin, normally `http://localhost:5173`, if it differs from its default.

Start the frontend:

```bash
npm run dev
```

Create Firebase users with the signup screen or Firebase Console. The current backend does not assign application roles or enforce role-based authorization, so signup does not grant an admin or manager role.

## Checks

```bash
npm run lint
npm run build
```

## Routes

| Route                              | Page                          |
| ---------------------------------- | ----------------------------- |
| `/`                                | Login                         |
| `/signup`                          | Account signup                |
| `/reset-password`                  | Password reset                |
| `/dashboard`                       | Executive dashboard           |
| `/dashboard/production`            | Tea production                |
| `/dashboard/forecasts`             | Yield estimates               |
| `/dashboard/reports`               | Reports                       |
| `/dashboard/data-entry/production` | Production data entry         |
| `/dashboard/data-entry/farmer`     | Farmer data entry prototype   |
| `/dashboard/data-entry/employee`   | Employee data entry prototype |
| `/dashboard/data-entry/sales`      | Sales data entry prototype    |
| `/dashboard/admin/users`           | User accounts prototype       |
