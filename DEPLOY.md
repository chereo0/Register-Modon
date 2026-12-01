# Deploying: backend on Render, website on Vercel

Order matters: the website needs the backend's address, and the backend needs the website's address.

## 1. Backend on Render

1. Render dashboard > **New > Blueprint** > pick the `Register-Modon` repo. It reads `render.yaml` (service `modon-api`).
2. When asked, fill in the values that are not in the file:

   | Variable | Value |
   |---|---|
   | `MONGODB_URI` | the same Atlas connection string as in `Backend/.env` |
   | `PUBLIC_SITE_URL` | the Vercel address, e.g. `https://register-modon.vercel.app` (set after step 2, then redeploy) |
   | `SMTP_USER` | your Brevo SMTP login (Brevo > SMTP & API) |
   | `SMTP_PASS` | your Brevo SMTP key |
   | `MAIL_FROM` | the sender verified in Brevo, e.g. `"Modon Award" <you@example.com>` |

3. Atlas > **Network Access**: Render's addresses change, so allow `0.0.0.0/0` (the database password still protects it) or use Render's outbound IPs.
4. When it is live, open `https://<your-service>.onrender.com/api/health`: it must answer `{"status":"ok","database":"connected"}`.

The staff account already exists in Atlas (it is the same database). To create another: run `npm run user:admin` locally with `ADMIN_EMAIL` and `ADMIN_PASSWORD` set in `Backend/.env`.

## 2. Website on Vercel

1. Vercel > **Add New > Project** > import the repo. Set **Root Directory** to `frontend`. Framework: Next.js (detected).
2. Environment variables:

   | Variable | Value |
   |---|---|
   | `API_ORIGIN` | the Render address, e.g. `https://modon-api.onrender.com` (no trailing slash) |
   | `NEXT_PUBLIC_SITE_URL` | the Vercel address of this site (used inside the QR codes) |

3. Deploy, then put the Vercel address into `PUBLIC_SITE_URL` on Render and redeploy the backend.

## 3. Check

- `https://<site>/api/health` answers ok (the website forwards `/api` to Render).
- Submit a test registration, sign in at `/login`, approve it, and check the email arrives and its QR opens the card.
- Open the gate page on a phone: Vercel is HTTPS, so the camera works.

## Good to know

- Render's free plan blocks Gmail's mail ports (25, 465, 587), so `render.yaml` sends mail through Brevo (`smtp-relay.brevo.com`, port 2525). Gmail SMTP only works on a paid Render plan.
- Render's free plan sleeps after ~15 minutes without traffic; the first request then takes up to a minute. A paid plan stays awake.
- Atlas and Render should be in nearby regions: every database call crosses that distance.
- `main` deploys automatically on both services when you push.
