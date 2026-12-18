# React + Vite

## Local development

The Vite development server proxies `/api` requests to `http://127.0.0.1:8000`
by default. Start the Laravel backend from `backend/` in PowerShell:

```powershell
$env:DB_CONNECTION = 'mysql'
$env:SESSION_DRIVER = 'file'
$env:CACHE_STORE = 'file'
php artisan serve --host 127.0.0.1 --port 8000
```

Then start the frontend from `frontend/`:

```powershell
npm run dev -- --host 127.0.0.1 --port 5174
```

Set `BACKEND_URL` before starting Vite if the backend uses another address.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
