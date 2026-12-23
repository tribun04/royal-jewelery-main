# Royal Jewelry

React/Vite storefront with an Express API using direct MySQL queries through `mysql2`.

## Local setup (XAMPP)

1. Start MySQL in XAMPP and create an empty database named `royal_jewelry` in phpMyAdmin.
2. Copy `server/.env.example` to `server/.env`. Set the MySQL URL, a random `JWT_SECRET` (32+ characters), frontend origin and admin credentials. XAMPP defaults are commonly `root` with an empty password.
3. From the project root run `npm install`.
4. Initialize and seed MySQL: `npm --prefix server run db:init`, then `npm --prefix server run db:seed`.
5. Create the admin user with `npm --prefix server run admin:create`.
6. Run the frontend with `npm run dev` and the API with `npm --prefix server run dev`.

## Deployment

Deploy the built frontend and the Node API as a Node.js application. Configure the hosting MySQL connection string as `DATABASE_URL` in the API environment; `127.0.0.1` refers to the hosting server, not your local XAMPP machine. Set `JWT_SECRET`, `FRONTEND_URL`, and `PORT` in the hosting environment. Run `npm run db:init` once against the hosting database, then `npm run db:seed` and `npm run admin:create` as needed. Route `/api/*` to the Node API; do not send API paths to the SPA fallback.

The SQL schema is in `server/sql/schema.sql`. The API uses parameterized SQL via `mysql2`; Prisma is not used at runtime.

## Build

`npm run build` installs frontend and API dependencies and builds the Vite frontend. `npm start` starts the API from the server package.
