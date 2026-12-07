# Local HTTPS

Install [mkcert](https://github.com/FiloSottile/mkcert#installation) on the machine running your browser for local evaluation. Run the following from the repository root.

```sh
mkcert -install
mkdir -p nginx/certs
mkcert -cert-file nginx/certs/fullchain.pem -key-file nginx/certs/privkey.pem localhost 127.0.0.1 ::1
docker compose up -d
docker compose exec nginx nginx -t
```

Open [https://localhost](https://localhost). The frontend is built into the Nginx image when Compose starts. Rebuild after frontend changes.

For live frontend development, run `npm ci && npm run dev` from `frontend/` and open [http://localhost:5173](http://localhost:5173). The Vite proxy forwards API and chat requests to the Gateway on `localhost:8080`.

For intranet deployment, replace the localhost certificate with one issued for your intranet hostname. Google and 42 OAuth still use localhost URLs; production sign-in needs the provider callbacks and auth redirects updated for that hostname.
