# TaskHub Frontend

React + Vite user interface for the TaskHub task tracker.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if needed.

The backend must be running at the URL in `VITE_API_BASE_URL` (default: `http://localhost:3000`).

## Environment variable

- `VITE_API_BASE_URL`: base URL of the Node.js API. Set it in the GitHub Actions repository variable for production; do not hard-code the API URL in source code.

## Azure Static Web Apps CI/CD

The workflow in `.github/workflows/azure-static-web-apps.yml` deploys on pushes to `main`.

In the GitHub repository settings:
- Add Actions secret `AZURE_STATIC_WEB_APPS_API_TOKEN` using the deployment token from your Static Web App.
- Add Actions variable `VITE_API_BASE_URL` with your HTTPS API URL, for example `https://api.example.com`.

Do not commit real `.env` files, tokens or passwords.
