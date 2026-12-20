# ebd-platform-frontend

Independent Angular 22 application — Enterprise Backend Development, Restaurant & KTV.

## Run and verify

Use Node.js 24.x supported by Angular 22. The committed lockfile makes installations reproducible.

```sh
npm ci
npm test
npm run format:check
npm run build
npm start
```

Open http://localhost:4201. The development proxy sends `/api/**` to the Gateway at
`http://localhost:9098`; change `proxy.conf.json` if needed. In production, configure your
hosting reverse proxy to forward `/api` securely to the Gateway.

## Architecture

```text
src/app/
├── core/
│   ├── auth/            # authentication and in-memory session
│   └── http/            # API transport, bearer interceptor, error mapping
├── layout/
│   └── portal-shell/    # navigation, header, content and sign-out
├── shared/
│   ├── components/     # reusable dynamic form, workspace, table and details
│   ├── models/         # reusable UI contracts
│   └── utils/          # form serialization, resource queries and formatting
├── features/           # portal-specific business functionality
├── app.config.ts       # application providers
└── app.ts/html/css     # minimal root and authentication boundary
```

Each component has its own folder and separate TypeScript, HTML and CSS files.
Feature-only configuration lives with its business feature, rather than in global shared
files. No component imports from a sibling project. HTTP clients and presentation
components have distinct responsibilities.

The existing tab-based navigation, API URLs, form payloads, and permissions are preserved.
The workspace avoids tracking search/pagination values as resource changes; stale list
and detail responses are ignored. Unit tests exercise serialization, query construction,
and display formatting. There are no new runtime dependencies. Prettier is a pinned development dependency; run `npm run format` to format sources.

## Live API smoke test

Start the existing Gateway, Keycloak, Config Server and required backend services before
running these checks.

1. Sign in as SYSTEM_ADMIN or PLATFORM_STAFF with valid provisioning.
2. Navigate through Owners, Properties, Users, Roles and Permissions.
3. Search and paginate available review queues; open details.
4. Confirm administrative mutation controls remain unavailable.
5. Sign out and sign in again; the workspace should reset.

## Scope and limitations

Owner and property review and administrative views remain read-only, as in the supplied project.
Tokens remain memory-only: a browser reload requires login. No backend modules or API
contracts were changed. Live end-to-end verification requires the existing backend stack.

## Premium UI

The provisional product name is Venue. The owner portal uses a hospitality-inspired forest
green palette; the platform console uses a restrained navy/blue palette. Theme tokens live
in `src/styles/tokens.css`. Component styles remain with their components.

- Inter is bundled locally using @fontsource-variable/inter (OFL-1.1).
- Phosphor regular icons are bundled locally using @phosphor-icons/web (MIT).
- The generated hospitality photograph is optimized to WebP in `src/assets/venue-interior.webp`.
  It was created with the built-in image generation tool from the prompt: "Refined contemporary
  Southeast Asian restaurant and entertainment venue interior, dark walnut timber, warm amber
  pendant luminaires, olive-green velvet, architectural hospitality editorial photography,
  no people, no text, no watermark."
- No remote font, image or icon service is required at runtime.
- All dashboard links use existing tabs and all displayed record data comes from existing API calls.
  Administrative approval mutations remain disabled.
