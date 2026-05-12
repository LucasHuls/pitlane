# Pitlane

> Old project, built to learn Fastify + Prisma. Not actively maintained.

Car maintenance tracker for the Dutch market. Keeps logs of service history, maintenance reminders, and pulls live vehicle data from the RDW open data API.

## Stack

- **Frontend** React 18, Vite, Tailwind CSS, React Query, Recharts
- **Backend** Fastify, Prisma, PostgreSQL
- **Runtime** Bun

## Features

- Log maintenance per vehicle (oil changes, tires, APK, etc.)
- Dashboard with cost charts and per-car stats
- Predictive due dates based on your average km/month
- RDW license plate lookup, auto-fills make, model, year, APK expiry, color
- APK inspection history via RDW open data

## Getting started

Requires [Bun](https://bun.sh) and Docker.

```bash
# Start the database
docker compose up -d

# Install dependencies
bun install

# Run migrations + seed demo data
cd packages/api
bun run prisma migrate deploy
bun run seed

# Start both api and web
cd ../..
bun run dev
```

App runs at `http://localhost:5173`. Demo login: `demo@pitlane.app` / `demo1234`.

## Project structure

```
packages/
  api/    Fastify REST API
  web/    React frontend
```
