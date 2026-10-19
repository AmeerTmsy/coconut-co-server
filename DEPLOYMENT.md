# Render deployment

Set NODE_ENV=production, CLIENT_URL=https://coconut-co-web.vercel.app and all secrets listed in .env.example in Render. Start command: npm start.

MONGO_URI must point to the intended hosted database. For Atlas, verify database user credentials (URL-encode special characters in passwords), cluster availability, and allow Render outbound IP addresses in Atlas Network Access. Never commit real credentials.

Startup now waits for MongoDB and exits on failure. Check Render startup logs and Atlas settings if deployment fails. /api/health returns 503 when a running server loses its database connection. An HTTP 200 confirms database connectivity at request time.

Production session cookies use SameSite=None; Secure. Browser mutations are checked against CLIENT_URL. Browsers that block third-party cookies may still require a same-site custom domain or frontend API proxy for persistent sessions.

Do not run npm run seed on an existing database: it deletes all products and categories.
