# Mercado Libre - Frontend Challenge

Pre-order confirmation data verification form with abuse prevention capabilities for Mercado Libre.

## Features

- **Data Verification Form**: Fullname, country (select), and address fields
- **Google reCAPTCHA v2**: Lazy-loaded for optimal performance (does not block initial render)
- **i18n Support**: Locale detection based on domain (.com.br = pt-BR, .com.ar = es-AR)
- **Query Parameters**: Supports `?referrer=/previous-step&token=123`
- **Mock APIs**: Built-in mock services for users and countries

## Tech Stack

- **Server**: Express 4.x + TypeScript (ESM)
- **Client**: React 18 + TypeScript + Vite
- **Validation**: Zod
- **Styles**: Sass with CSS Modules

## Prerequisites

- Node.js >= 18.0.0
- npm

## Installation

```bash
npm install
```

## Environment Variables

Create a `.env` file in the root directory:

```env
NODE_ENV=development
PORT=3000
HOST=localhost

# Google reCAPTCHA v2 keys
RECAPTCHA_SITE_KEY=6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI
RECAPTCHA_SECRET_KEY=6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe

# CORS
CORS_ORIGIN=*

# Log level
LOG_LEVEL=info

# External APIs (optional, uses mock data if not set)
#MELI_USERS_API_URL=
#MELI_COUNTRIES_API_URL=
```

## Development

Run both server and client in development mode:

```bash
npm run dev
```

Or run them separately:

```bash
# Server only (http://localhost:3000)
npm run dev:server

# Client only (http://localhost:5173)
npm run dev:client
```

## Build

```bash
npm run build
```

This builds both the client (Vite) and server (TypeScript).

## Production

```bash
npm run build
npm start
```

The production server serves the React app and API from the same port (3000).

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/meli-users?token=<token>` | Get initial form data |
| GET | `/api/meli-countries` | List available countries |
| POST | `/api/verification/submit` | Submit verification |
| GET | `/api/verification/validate-token?token=<token>` | Validate token |

### Test Tokens

For development, use these mock tokens:
- `token-123` - Argentine user (Juan Perez)
- `token-456` - Brazilian user (Maria Silva)
- `token-789` - Mexican user (Carlos Rodriguez)

## Project Structure

```
src/
├── client/                 # React frontend
│   ├── components/         # React components with CSS modules
│   ├── config/             # Client configuration
│   ├── context/            # React contexts (i18n)
│   ├── hooks/              # Custom hooks (useForm, useReCaptcha)
│   ├── i18n/               # Translation files (es-AR, pt-BR)
│   ├── styles/             # Global SCSS (abstracts, base, layout)
│   └── utils/              # Utility functions
├── server/                 # Express backend
│   ├── config/             # Server configuration
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Express middleware
│   ├── routes/             # API routes
│   └── services/           # Business logic & mock data
└── shared/                 # Shared types and validations
    ├── types/              # TypeScript interfaces
    └── validations/        # Zod schemas
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Run server and client in development |
| `npm run dev:server` | Run server only with hot reload |
| `npm run dev:client` | Run Vite dev server |
| `npm run build` | Build for production |
| `npm run build:server` | Build server only |
| `npm run build:client` | Build client only |
| `npm start` | Start production server |
| `npm run typecheck` | Run TypeScript type checking |

## Development Approach

This project was developed using AI-assisted tooling for:
- Initial boilerplate generation and project scaffolding
- Code review and optimization suggestions

All architectural decisions, implementation logic, and problem-solving 
were performed by me. The AI served as a productivity multiplier, 
similar to using Stack Overflow, documentation, or pair programming.
