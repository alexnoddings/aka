<picture>
  <img alt="aka logo" src="admin/static/favicon.svg" width="96">
</picture>

# aka

aka is a lightweight personal URL shortener.

It runs on [Cloudflare Workers](https://workers.cloudflare.com/)
with a [SvelteKit](https://svelte.dev/docs/kit/introduction#What-is-SvelteKit) admin interface.

## Structure

The main site runs on [Cloudflare Workers](https://www.cloudflare.com/en-gb/developer-platform/products/workers/)
and redirects users to links based on the path they are accessing.

The admin site runs on [Cloudflare Workers](https://www.cloudflare.com/en-gb/developer-platform/products/workers/)
and uses [SvelteKit](https://svelte.dev/docs/kit/introduction#What-is-SvelteKit).

Data is stored in a [Cloudflare D1 database](https://www.cloudflare.com/en-gb/developer-platform/products/d1/).

```mermaid
architecture-beta
    group cf(cloud)[Cloudflare]

    service db(database)[D1 Database] in cf
    service web(server)[Web Worker] in cf
    service admin(server)[Admin Pages] in cf

    service users(internet)[Users]
    service admins(internet)[Admins]

    users:R -- L:web
    admins:R -- L:admin

    web:R -- T:db
    admin:R -- L:db
```

## Local development

### First-time setup

```bash
cd web
npm install
# init:
# - generates TS types
# - applies migrations to the local D1 database
npm run init
```

```bash
cd admin
npm install
# init:
# - generates TS types
npm run init
```

### Running web

Web is hosted locally at http://localhost:8777/.

```bash
cd web
npm run dev
```

### Running admin

Admin is hosted locally at http://localhost:8778/.

```bash
cd admin
npm run dev
```

### Checks and tests

The CI runs the following checks on every push and pull request:

```bash
npm run check  # type check
npm run lint   # prettier and eslint
npm test       # vitest
```

### Migrations

Migrations live in `migrations/` and are applied in filename order by `wrangler d1 migrations apply`.

- Locally, run `npm run migrate` in `web`
- Deployed databases are migrated by the deploy workflow, before the workers deploy

To add a migration, add the next numbered `.sql` file to `migrations/`.
