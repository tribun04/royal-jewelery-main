# Royal Jewelry

Dyqan online me React/Vite, API Express dhe databazë MySQL. API-ja shërben edhe frontend-in e ndërtuar, prandaj një proces Node.js mund të mbajë të gjithë aplikacionin.

## Zhvillim lokal

1. Nise MySQL dhe krijo databazën `royal_jewelry`.
2. Kopjo `server/.env.example` në `server/.env`. Vendos `DATABASE_URL`, një `JWT_SECRET` unik me së paku 32 karaktere, `FRONTEND_URL` dhe kredencialet e administratorit. Mos e publiko skedarin `.env`.
3. Instalo varësitë me `npm install` dhe `npm --prefix server ci`.
4. Përgatit databazën dhe të dhënat fillestare:

   ```sh
   npm --prefix server run db:init
   npm --prefix server run db:seed
   npm --prefix server run catalog:import
   npm --prefix server run admin:create
   ```

5. Nise frontend-in me `npm run dev` dhe API-në me `npm --prefix server run dev`.

## Deploy

Projekti përfshin `Dockerfile` për Cloud Run ose platforma të tjera që nisin kontejnerë. Imazhi ndërton frontend-in dhe e nis bashkë me API-në në portin që cakton platforma.

Vendos këto variabla në ambientin e prodhimit:

- `DATABASE_URL`: lidhja MySQL e hostuar, me kredenciale të sigurta dhe qasje nga aplikacioni.
- `DATABASE_SSL=true` kur ofruesi i databazës kërkon TLS; `DATABASE_POOL_SIZE` kontrollon numrin maksimal të lidhjeve.
- `JWT_SECRET`: sekret i rastësishëm, privat, me së paku 32 karaktere.
- `FRONTEND_URL`: origjina publike e dyqanit, p.sh. `https://shop.example.com`. Lejohen disa origjina të ndara me presje.
- `PORT`: caktohet zakonisht automatikisht nga platforma.
- `NODE_ENV=production`: aktivizon kontrollet dhe sjelljen e sigurt të ambientit të prodhimit.
- `ADMIN_EMAIL` dhe `ADMIN_PASSWORD`: përdoren kur ekzekutohet `admin:create`; cakto një fjalëkalim unik me së paku 14 karaktere.
- `BANK_NAME`, `BANK_ACCOUNT_NAME`, `BANK_IBAN` dhe `BANK_BIC`: opsionale; aktivizojnë pagesën me transfer bankar.
- `VITE_GOOGLE_CLIENT_ID`: opsionale, ID publike e klientit Google. Jepet gjatë ndërtimit të imazhit, jo si sekret runtime.
- Email-i për rivendosjen e fjalëkalimit kërkon `RESEND_API_KEY` dhe `EMAIL_FROM`, ose `SMTP_HOST`, `SMTP_USER`, `SMTP_PASSWORD` dhe `EMAIL_FROM`.

Përgatit databazën e prodhimit veçmas nga procesi i aplikacionit: ekzekuto `npm --prefix server run db:init`, pastaj `npm --prefix server run catalog:import` për katalogun e produkteve dhe `npm --prefix server run admin:create` për administratorin. Ekzekuto `npm --prefix server run db:seed` vetëm kur dëshiron produktet shembull. Vendos variablat e prodhimit para ekzekutimit; administratorët duhet të hyjnë përsëri pas migrimit. Mos përdor të dhënat ose kredencialet e databazës lokale në prodhim.

Kontrollo disponueshmërinë përmes `GET /api/health`; përgjigjja `200` tregon që API-ja dhe databaza janë gati. `GET /sitemap.xml` dhe `GET /robots.txt` përdorin `FRONTEND_URL` për domain-in publik.

Pagesa me kartë/Paysera është e çaktivizuar derisa të konfigurohet integrimi real me ofruesin. Pagesa me para në dorë është aktive; transferi bankar shfaqet vetëm kur plotësohet `BANK_IBAN`.

## Ndërtimi

`npm run build` ndërton frontend-in në `dist/` dhe nuk prek varësitë e API-së. `npm run build:deploy` instalon varësitë e API-së dhe ndërton frontend-in; ndalo fillimisht procesin lokal të API-së para se ta përdorësh. `npm start` nis API-në dhe shërben frontend-in e ndërtuar. `npm run preview` është vetëm për shikimin lokal të frontend-it.
