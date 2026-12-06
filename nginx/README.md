# Local HTTPS

Install [mkcert](https://github.com/FiloSottile/mkcert#installation) on the machine running your browser. Run the following from the repository root.

```sh
mkcert -install
mkdir -p nginx/certs
mkcert -cert-file nginx/certs/fullchain.pem -key-file nginx/certs/privkey.pem localhost 127.0.0.1 ::1
npm --prefix frontend ci
npm --prefix frontend run build
docker compose up -d
docker compose exec nginx nginx -t
```

Open [https://localhost](https://localhost). Run the frontend build again after making UI changes. The Vite development server remains available on port 5173.

Google and 42 OAuth still use their existing localhost URLs. Moving those flows to HTTPS requires updating the provider callbacks and auth redirects.
