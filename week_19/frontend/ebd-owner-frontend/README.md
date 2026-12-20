# ebd-owner-frontend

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

Open http://localhost:4200. The development proxy sends `/api/**` to the Gateway at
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

1. Register a new business owner using a RESTAURANT or KTV business type.
2. Verify provisioning finishes, then sign in.
3. Edit an eligible owner profile, add a document reference and submit for verification.
4. View history and properties. Verify creation is only available for a verified and active owner.
5. Search properties, filter by status, change page, open details and return to the list.
6. Sign out and sign in again; the workspace should reset.

## Scope and limitations

Document references require existing media UUIDs; file upload and preview are not implemented.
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
