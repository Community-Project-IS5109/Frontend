# Forest Hill Tea Dashboard

A React frontend for the Forest Hill Tea smart dashboard and predictive analytics system. The interface presents operations, production, forecasting, reporting, data-entry, and administration views for Forest Hill Tea Company in Sri Lanka.

This repository currently contains the frontend prototype. Authentication and data are demonstration-only and run in the browser.

## Features

- Executive operations overview
- Tea production dashboard
- Future production and sales estimates
- Production, farmer, employee, and sales data-entry pages
- User account administration
- Reports view
- Login, signup, password-reset, and dashboard layouts

## Routes

| Route | Page |
| --- | --- |
| `/` | Manager login |
| `/signup` | Account signup |
| `/reset-password` | Password reset |
| `/dashboard` | Executive dashboard |
| `/dashboard/production` | Tea production |
| `/dashboard/forecasts` | Future estimates |
| `/dashboard/reports` | Reports |
| `/dashboard/data-entry/production` | Production data entry |
| `/dashboard/data-entry/farmer` | Farmer data entry |
| `/dashboard/data-entry/employee` | Employee data entry |
| `/dashboard/data-entry/sales` | Sales data entry |
| `/dashboard/admin/users` | User accounts |

The sales, community and environment, and employment routes currently display a "coming soon" placeholder.

## Demo Accounts

Use either account on the login page:

| Role | Email | Password |
| --- | --- | --- |
| Manager | `manager.demo@foresthill.example` | `ManagerDemo123!` |
| Admin | `admin.demo@foresthill.example` | `AdminDemo123!` |

Demo credentials are checked only in `src/App.jsx`; no real authentication or backend is connected.

## Technology Stack

- React 19
- Vite 8
- JavaScript
- Tailwind CSS 4
- ESLint 10

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Vite serves the application locally and prints the development URL in the terminal.

### Production Build

```bash
npm run build
npm run preview
```

### Lint

```bash
npm run lint
```

## Project Structure

```text
src/
├── layouts/       Authentication and dashboard layouts
├── pages/
│   ├── auth/      Login, signup, and password reset
│   ├── admin/     User account management
│   ├── dashboards/
│   ├── data-entry/
│   └── reports/
├── App.jsx        Client-side route selection
├── App.css        Application styles
└── main.jsx       React entry point
```
