# goose.ai on Cloudflare Pages

Plain JavaScript chat app using Cloudflare Workers AI.

## Deploy
1. Push this folder to a GitHub repository.
2. Cloudflare dashboard: Workers & Pages, create a Pages project, connect the repo.
3. Build command `npm run build`, output directory `out`. Deploy.
4. `wrangler.toml` adds the `AI` binding. Change `name` if your project name differs.

## Run locally
    npm install
    npx wrangler login
    npm run preview

Local chat uses your account's daily allowance. Models are listed in `src/lib/types.js`.
