# HomeBuild Tracker

Full-stack home construction management web application for tracking budgets, expenses, build stages, materials, vendors, payments, and receipts.

- **Live Demo:** [sanjeevshome.netlify.app](https://sanjeevshome.netlify.app/)
- **Author:** [Sanjeevappa Gari Naresh](https://github.com/naresh043)

## Repository Structure

```text
HomeBuildTracker/
├── client/       # React, TypeScript, Vite, Tailwind CSS, Redux Toolkit, TanStack Query & Table, Recharts, PWA
├── server/       # Node.js, Express, TypeScript, MongoDB/Mongoose, JWT, bcrypt, Zod, Helmet, Cloudinary, Multer
├── apitesting/   # API testing resources
├── docs/         # PRD, PWA engineering addendum, and project status notes
└── .github/      # CI/workflow configuration
```

## Tech Stack

- **Frontend (`client/`):** React, TypeScript, Vite, Tailwind CSS, Redux Toolkit, TanStack Query, TanStack Table, React Hook Form, Zod, Base UI, GSAP, Lenis, Lucide React
- **Backend (`server/`):** Node.js, Express, TypeScript, MongoDB / Mongoose, JWT, bcrypt, Helmet, CORS, Express Rate Limit, Zod, Cloudinary, Multer
- **Testing & Quality:** Vitest (`server/`), Node.js test runner (`client/tests`), ESLint, TypeScript typechecking (`tsc --noEmit`), PWA validation script

## Getting Started

See the dedicated package guides for environment variables and setup details:

- Frontend setup: [`client/README.md`](client/README.md) (copy `client/.env.example`)
- Backend setup: [`server/README.md`](server/README.md) (copy `server/.env.example`)

### Common Commands

```bash
# Client
cd client
npm install
npm run dev
npm run typecheck
npm run test
npm run validate:pwa
npm run build

# Server
cd server
npm install
npm run dev
npm run typecheck
npm run test
npm run build
```

## Documentation

- [`docs/PRD.md`](docs/PRD.md)
- [`docs/PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md`](docs/PRD-PWA-GITHUB-ENGINEERING-ADDENDUM.md)
- [`docs/project status.md`](docs/project%20status.md)

## License

Licensed under the [MIT License](LICENSE).
