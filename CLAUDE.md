# Lumora Portfolio

A clone of https://lumora-sl.com (a spa and beauty center): the public site plus its admin dashboard.
It copies the existing features, data, colors and animations. The UI may be improved, but nothing is
removed or redesigned without the user's approval. Never change anything on the live site or its admin.

- `backend/`: Laravel 13, Sanctum (cookie/SPA auth), Eloquent, MySQL locally (tests use in-memory SQLite).
- `frontend/`: React 19 + Vite, **TypeScript only** (`.ts`/`.tsx`, strict), Tailwind CSS v4, React Router, RTK Query, lucide-react,
  `motion` (Framer Motion) for animations, `react-icons` only for brand logos, `flag-icons` for country flags.

The user is an intern who knows .NET well and is new to Laravel. Explain Laravel ideas by comparing
them to .NET when that helps.

## How to work with the user

- Discuss architecture and design first. Implement only after the user approves.
- **Never add new folders, layers, traits or other structural changes without the user's approval.**
  Prefer built-in Laravel features over custom classes; keep it simple.
- **New techniques or behaviors (caching, queues, events, ...) need their own explanation and an explicit
  yes before they are built.** A one-line mention inside a bigger proposal is not approval.
- **Before and while implementing each feature, list the concerns from the checklist below that apply
  to it.** Say which ones the code already handles (and how, for example "Sanctum hashes tokens",
  "Eloquent binds parameters, so no SQL injection") and which ones still need work. The user must be
  able to tell their mentor exactly what is handled and why.
- When something important is decided, add it to this file so it survives context compaction.
- **Names say what a file is**: interfaces start with `I` (`IImageStorage`), services end in `Service`,
  test-only code is `Fake...` under `tests/`. Folders and names follow the existing features' pattern.

## Backend architecture

- Feature-based: `backend/app/Features/<Feature>/` with `Controllers`, `DTOs`, `Enums`, `Models`,
  `Requests`, `Resources`, `Services` and `routes.php`. Add a folder only when it has a real job;
  small features do not need every layer (no Service or DTO for simple reads).
- Inside a feature with **several models**, `Requests/`, `DTOs/` and `Resources/` have one subfolder per
  model (e.g. `Requests/Sliders/StoreSliderRequest.php`). A feature with **one model** keeps its files
  directly in those folders (e.g. `Inquiries/Requests/StoreInquiryRequest.php`). Controllers and Services
  are always flat. No `.gitkeep` files. One controller and one
  service per table; a feature can have several.
- Flow: Request (validation) → DTO (typed input) → Service (business logic) → Model → Resource (JSON).
- Public read endpoints live in the table's own controller (`index`/`show`), not in a separate
  controller. A separate public controller is only for a page that combines several tables (`/home`,
  `/business-info`).
- Controllers have no base class (Laravel's empty `App\Http\Controllers\Controller` was removed; the user's
  decision), so there is no `app/Http` folder.
- Naming: controllers keep Laravel's resource names (`index`, `store`, `show`, `update`, `destroy`) so
  every feature looks the same; the only extra name is `reorder`.
- Ordering pattern: lists the admin orders have `sort_order` (new rows go to the end) and
  `PUT /<resource>/order` with `{ "ids": [...] }` (every ID exactly once: `size` + `distinct` + `exists`
  rules), saved in a transaction, answered with the reordered list. The `order` route is declared before
  `{id}`. Sliders are reordered per type (`{ "type", "ids" }`).
- DTO naming: one `<Model>Data` when adding and editing take the same fields (`PhoneData`);
  `Create<Model>Data` / `Update<Model>Data` when they differ. Routes are always written out explicitly (no `apiResource`). Service methods use descriptive names: `getAdmins`, `createAdmin`,
  `updateAdmin`, `deleteAdmin`.
- `routes/api.php` loads every `Features/*/routes.php`. Each has public routes and admin routes behind
  `auth:sanctum`.
- Migrations, factories, seeders, middleware, providers and config stay in their standard Laravel places.
- `app/Integrations/Images/` (implemented, tests in `tests/Feature/Integrations`): everything about images,
  on **ImageKit**. Features never call ImageKit; they use `ImageService` and `ImageRule` only.
  - `Storage/IImageStorage` (interface: `upload`, `delete(fileId)`, `url(path)`), `Storage/ImageKitStorage`
    (Laravel's `Http` client, not the SDK: the SDK cannot set a timeout and `Http::fake()` can test ours).
    Bound in `AppServiceProvider`; changing provider = one new class + that binding.
  - `Services/ImageService`: `replace(image, profile, folder, oldFileId, save)` counts the upload
    (`image-uploads` limiter), converts to WebP with GD, turns phone photos upright (EXIF), scales down to
    the profile's max width keeping the shape (never enlarges), names it with a ULID, uploads, calls
    `save(StoredImage)`, then queues the old file's deletion (or the new file's, if saving failed).
    `delete(fileId)` queues `DeleteImageJob`; `url(path)`. Call `replace()` outside a transaction (do the
    database work inside `save`).
  - `Rules/ImageRule`: `required(ImageProfile)` / `optional(ImageProfile)`, used in every feature's Form
    Request. jpg/jpeg/png/webp by real content, no SVG, max file size, min width of the profile, and a hard
    max width/height (bigger is rejected without being opened, to save memory).
  - `Enums/ImageProfile`: `FullWidth` (desktop sliders, page banners, extra services background) and
    `Standard` (everything else, all mobile images). `DTOs/StoredImage`: `path` + `fileId`.
  - All numbers are in `.env` → `config/images.php`; credentials and timeouts → `config/services.php`
    `imagekit`. Only the private key is used (uploads go through the backend; the public key is only for
    browser uploads, so it is not used).
  - ImageKit folders: `lumora-images/<feature folder>/` (fixed root, not in `.env`).
  - Each image column is two columns: `<name>_path` (builds the URL) and `<name>_file_id` (ImageKit deletes
    by file ID). Never store full URLs. Resources use `resolve(ImageService::class)->url($this->x_path)`.
  - `Jobs/DeleteImageJob` (implemented): Laravel's built-in queue, no custom table. `dispatch($fileId)` adds
    a row to `jobs`; the worker runs `handle(IImageStorage)`, removes the row on success, retries with
    backoff on failure, then moves it to `failed_jobs` with the error (`php artisan queue:retry all`).
    404 counts as success, so running twice is harmless. `IMAGE_DELETE_TRIES` and
    `IMAGE_DELETE_BACKOFF_SECONDS` in `.env` → `config/images.php` `delete_job`.
- Background jobs: Laravel's built-in queue with `QUEUE_CONNECTION=database`. It must stay `database`
  (same database as the data, `after_commit` false): a job dispatched inside a transaction is saved or
  rolled back with it. Switching to Redis would need `->afterCommit()` on those dispatches. Jobs live in
  the module that owns them (`Integrations/<X>/Jobs/`, `Features/<X>/Jobs/`), not in a central folder.
  The worker is a separate process: `composer run dev` starts the server and `queue:listen` together
  locally; production needs Supervisor running `php artisan queue:work`. Tests use `QUEUE_CONNECTION=sync`
  (jobs run at once) or `Queue::fake()`.
- Rate limiting: every named limiter is in `app/Providers/RateLimitServiceProvider.php`, every number in
  `config/rate_limits.php` (from `.env`). Counters live in the cache.
- Every number that may change (limits, sizes, counts, timeouts) goes in `.env` through a config file.
- PHP settings (`C:\php\php.ini` locally, the server's php.ini in production): `upload_max_filesize = 10M`,
  `post_max_size = 25M` (above our 1 MB rule so Laravel can answer with a clear message),
  `memory_limit = 256M`, `extension=gd`, `extension=exif`, and `curl.cainfo` / `openssl.cafile` pointing
  to a CA bundle (`C:/php/extras/ssl/cacert.pem`) so HTTPS calls work.
- Laravel Boost is installed (dev only): guidelines in `backend/CLAUDE.md`, MCP server in the root `.mcp.json`.
- **Edit endpoints use PATCH** (the user's rule): only the fields sent change. **Always the "sent keys"
  style**, never "null = not sent": required fields are `sometimes|required`, optional fields are
  `sometimes|nullable` (sent as null = clear it). The `Update<Model>Data` DTO has `array $fields`
  (`validated()` minus image fields, so only keys that were sent) and `array $images` (only files that were
  sent); the service does `$model->fill($data->fields)`. Not sent = untouched, value = updated, null = cleared.
  With files, the frontend sends `""` for a cleared field (Laravel's `ConvertEmptyStringsToNull` makes it null). `PUT` is only for replacing a whole list, like `PUT /<resource>/order` (it sends only `{ "ids" }`, never
  the rows' data, and replaces the whole order, so PUT is the right verb).
  Sliders, work steps, stats and extra services keep PUT (small, user's decision). BusinessInfo still uses
  PUT until the user decides.
- File uploads on update are sent as POST with `_method=PATCH` (PHP reads files only on POST). Images
  are fields of their normal update endpoint, not separate endpoints.
- Pagination: every page size lives in `config/pagination.php` (from `.env`, e.g.
  `PAGINATION_INQUIRIES_PER_PAGE`). Services call `->paginate(config('pagination.<list>_per_page'))`;
  the response has `data`, `links` and `meta` (`total`, `last_page`, ...).
- Caching (approved for the public homepage, business info and gallery only): Laravel's built-in `Cache` with `CACHE_STORE=database`
  (the `cache` table from Laravel's default migration, also used by the rate limiter). Switching to `file` or
  `redis` later is an `.env` change. Any other caching needs the user's approval first.
- The cache may hold only plain arrays (`serializable_classes => false`), so cache finished responses,
  not models. Clear caches after commit (`DB::afterCommit`).
- Errors: Laravel's built-in exceptions only. For a broken business rule use `abort(409, 'message')`; no
  custom exception classes. `bootstrap/app.php` renders every 429 as `{ "message", "retry_after" }` +
  `Retry-After`.
- `.env` holds only settings the project uses; settings read in code go through a config file
  (never `env()` outside `config/`).
- Features may use another feature's model directly. Gallery and Inquiries depend on SpaServices; the only
  reverse use is SpaServices counting gallery images before a delete and clearing the gallery cache. No repository layer: Eloquent is enough.

## Frontend architecture

Everything is under `frontend/src/`. Folders, not single files; folder names are PascalCase, files camelCase.
- `pages/<Page>/index.tsx` for the public pages (Home, Collection, Services, ServiceDetails, Gallery,
  Contact) and `pages/Dashboard/<Page>/index.tsx` for the dashboard (Login, Testimonials, PageBanners,
  BusinessInfo, Collection, Services, Gallery, Team, Inquiries, Admins). Dashboard page
  names follow the backend features (Inquiries, not "Contacts"; Admins, not "Users").
- `components/<Page>Components/` holds one page's sections and forms (e.g. `HomeComponents/`);
  `components/DashboardComponents/<Page>Components/` the same for the dashboard; `components/Shared/` holds
  what the whole site shares (header, footer, pagination, ...).
- `clients/<controller>Api.ts`: **one file per backend controller** (not per feature), camelCase, with only
  that controller's endpoints (`sliderApi.ts`, `spaServiceApi.ts`, `serviceBenefitApi.ts`, ...).
- `store/index.ts`: the Redux store and the base RTK Query API. Related data refreshes itself through
  `providesTags` / `invalidatesTags`, never by refetching by hand.
- `types/<name>Types.ts` and `validators/<name>Validator.ts`: one file per API, mirroring the backend's
  Resources/DTOs and Form Requests (`sharedTypes.ts`, `sharedValidator.ts` for what they share).
- `toFormData(fields, 'PATCH')` (in the store) builds file uploads: undefined = not sent, null = sent as `""`
  (cleared). Edit forms send only the fields that changed (sent-keys style). `getErrorMessage(error)` gives
  Laravel's first validation error or message.
- Tools: Tailwind first (CSS only where Tailwind cannot do it: `@theme` colors/fonts, `@utility site-container`,
  the dashboard's form classes). Breakpoints are in px in `@theme` (same widths as Tailwind's), so `md:` and the
  live site's `min-[992px]:` sort correctly; never use rem breakpoints. Animations with Motion (`motion/react`), no CSS keyframes. lucide-react for
  icons; react-icons (`fa6`) only for brand logos (`components/Shared/SocialIcon`). Opening animations only on
  dashboard modals/alerts: some windows clear their data on close, so an exit animation would show them empty.
- Each component asks for its own data where it is shown (nothing is prefetched). Several components share one
  cached request through `selectFromResult` (e.g. each homepage section reads its slice of `GET /home`; the
  menu, footer, booking buttons and contact page share `GET /business-info` and `GET /spa-services`).
  Benefits are loaded only on a service's page (`GET /spa-services/{id}`).
- The 401 redirect to the login page happens only under `/dashboard`.
- Route splitting (approved): `App.tsx` loads every page and `DashboardLayout` with `React.lazy`, so each page is its
  own file. `Suspense` with `PageLoader` sits inside both layouts (the menu stays visible) and around all routes.
  `Shared/ErrorBoundary` wraps each of those `Suspense`s: a crashed page or a failed page download shows a message and
  a reload button, the menu keeps working, and opening another page clears it (`resetKey`).
  New pages must be added with `lazy(() => import(...))`. `PublicLayout` is a normal import.

### Public site (implemented)

- Copies the live site (texts, colors, fonts, layout, animations). Routes under `PublicLayout` (top bar,
  sticky menu with the services dropdown, mobile menu, footer; scrolls to the top on a new page): `/`,
  `/collection`, `/services`, `/services/:spaServiceId`, `/gallery`, `/contact`; unknown paths go to `/`.
- `components/Shared/`: `AnimatedButton` (the live "thm-btn" fill from the bottom-left corner), `BookingLink`
  (every "Book now" opens WhatsApp with the primary phone, else `/contact`), `Carousel` (Motion, seamless loop,
  autoplay paused on hover, arrows, swipe), `Reveal` (fade-up on scroll, replaces AOS/WOW), `PageBanner`,
  `GradientTitle`, `ServiceCard`, `SocialIcon`, `HeaderTopBar`, `MainMenu`, `MobileNav`, `Footer`.
- Images (user's decision): the homepage shows `PageLoader` until all slider images of this screen size are loaded
  (`HomeComponents/useHeroSlides`, 8 s at most); every other image has `loading="lazy"`, written before `src`.
  Logos and page banners (CSS backgrounds at the top of the page) load at once.
- Different from the live site on purpose (user's decisions): slider dots in their own row under the slider; no
  animation on the "Get to know us" photo and flower; in "How It Works" the photo and its own gold
  ring grow on hover inside a fixed outer ring; top bar social icons get a line under them on hover instead of growing.
- Static images in `frontend/public/images/` (logos, welcome shape, stat icons). The live site's missing
  (404) decoration images are skipped.
- The testimonial form opens from the homepage with `?testimonial=add` (the link in the dashboard's
  "service done" WhatsApp message). There is no public testimonials list and no team section (like the live site).
- Contact: map of the first saved location (`maps.google.com/maps?q=...&output=embed`, no API key), own
  country list in `ContactComponents/countries.ts` with flag-icons, `?service=<id>` preselects the service
  (gallery "Take Appointment"). Both public forms have the `website` honeypot.
- The footer says "© Copyright <year> by Lumora" (the live site credits "violet pro").

### Dashboard (implemented: all pages)

- Copies the live dashboard's look (colors, fonts, texts, animations) with lucide icons; tables scroll
  inside their card instead of overflowing. Routes: `/dashboard/login`, `/dashboard` (Testimonials is the
  home: welcome text, 4 counters, testimonials table, guide), `/dashboard/page-banners`, `/info`,
  `/collection`, `/services`, `/gallery`, `/team`, `/inquiries` ("Contacts"), `/admins` ("Users").
- `components/DashboardComponents/Shared/`: `DashboardLayout` (checks `GET /auth/me`, sidebar + navbar,
  passes the admin through `<Outlet context>`), `Sidebar` (unread inquiries badge), `Navbar`,
  `ProfileModal`, `PageHeader`, `InputGroup`, `ImageFileInput`, `ReorderButtons` (up/down arrows),
  `TextFormModal`. `components/Shared/`: `Modal`, `AlertDialog` (in-house SweetAlert2 look-alike:
  `showAlert`, `confirmDelete`, `showSuccess`, `showError`; no extra package), `Pagination`.
- The Info page (`pages/Dashboard/BusinessInfo`) shows the HomeContent and BusinessInfo features in five
  tabs (Whom we are, Contact, Details, Desktop Sliders, Mobile Sliders; `?tab=` in the URL). The extra
  services background image is a card in the Details tab (no separate page). The services section title is
  on the Services page.
- The live site's edit pages (product, service) are edit windows (modals) here. Form windows mount their
  form only while open, so it starts from the current values (no reset effects).
- No counting endpoint: counters use list lengths and paginated `meta.total`.
- Gallery uploads several images as one request each; bulk delete deletes one by one.
- Social platforms show their brand logo (react-icons) and name (`PLATFORM_NAMES` in `socialLinkTypes.ts`).

## Deployment (demo, temporary; a real Oracle deployment comes later)

- Free plans only: **Render** (backend, Docker, `render.yaml` at the root), **Cloudflare Workers** (frontend,
  `frontend/wrangler.jsonc`), **Neon** (PostgreSQL; there is no free hosted MySQL anymore, Aiven's free MySQL ended
  on 2026-12-21). Local development stays on MySQL and tests on SQLite, so queries must work on all three
  (e.g. `whereLike` for case-insensitive search, not `where(..., 'like', ...)`).
- `backend/Dockerfile` (PHP 8.5 + Apache, `pdo_pgsql`, GD with WebP, EXIF, upload limits) and
  `backend/docker-start.sh` (`config:cache`, `route:cache`, `event:cache`; not `optimize`, which fails because there is
  no `resources/views`; then `migrate --force`, the queue worker in a restart loop in the background,
  then Apache): one container runs the web server and the queue worker together (user's decision).
- The backend address is the `API_ORIGIN` variable everywhere: `frontend/.env` (git-ignored, from `.env.example`) for the
  Vite proxy locally, the Cloudflare dashboard (Worker > Settings > Variables and Secrets) in production; `wrangler.jsonc`
  has `keep_vars: true` so deploys keep it. No `VITE_` prefix, so it never reaches the browser's JavaScript.
- Cloudflare deploys from GitHub (Workers Builds): root `frontend`, build `npm run build`, deploy `npx wrangler deploy`.
- No custom domain (user's decision). `frontend/worker/index.ts` forwards `/api/*` and `/sanctum/*` to Render, so the
  browser sees one site and Sanctum's cookies stay first-party, like the Vite proxy locally. It sets
  `X-Forwarded-For` to the visitor's `CF-Connecting-IP`; `bootstrap/app.php` trusts all proxies so `$request->ip()`
  is that IP. Calling the Render URL directly can fake the IP (accepted for the demo).
- Env vars are set by hand on Render by pasting `backend/.env.production` (git-ignored, left out of the image) into
  "Add from .env". The database is separate `DB_*` variables from Neon's direct host (no `-pooler`), `DB_SSLMODE=require`.
- Local data was moved to Neon with a one-time export script (MySQL rows → a PostgreSQL SQL file run in Neon's SQL
  Editor after the first deploy created the tables). Images stay on ImageKit, so nothing else moves.

## Features

| Feature | Tables |
|---|---|
| Auth | No tables. Login, logout, current admin ("me"). Session cookie auth |
| Admins | `admins` (model `Admin`, also the auth model). List, add, edit, delete. Editing your own profile uses the same edit endpoint |
| HomeContent (implemented, tests in `tests/Feature/HomeContent`) | Public `GET /home` (one cached response for the whole page). Admin: one `PATCH /home-content` for all its texts and both images (only sent fields change; no separate image endpoints), and separate CRUD per table. `StatKey` enum. `home_contents` (one row: about_text, about_image, mission, vision, services_section_title, extra_services_background), `sliders` (type desktop/mobile), `work_steps` (3 predefined), `stats` (4 predefined, by `key`), `extra_services` |
| BusinessInfo (implemented, tests in `tests/Feature/BusinessInfo`) | Public `GET /business-info` (cached like `/home`: phones, emails, locations, social links, working hours). Admin: CRUD per table + `PUT /<table>/order`. `phones` (exactly one `is_primary` while phones exist: the first is primary, marking another moves it, deleting the primary passes it to the first remaining; unmarking the primary is a 409), `contact_details` (type email/location; email values must be valid emails), `social_links` (`SocialPlatform` enum, each platform once, http/https URLs), `working_hours` (`Weekday` enum, day 1 = Monday ... 7 = Sunday, each day once, `HH:MM`, closes after opens; a missing day is closed). Sample data only from the dev seeder `BusinessInfoSeeder` |
| SpaServices (implemented, tests in `tests/Feature/SpaServices`) | `SpaServiceController`: public `GET /spa-services` (short list: name, short description, main and side image, in order) and `GET /spa-services/{id}` (details + benefits); admin add (both images required, Standard, folder `spa-services`), PATCH, `PUT /spa-services/order`, delete (409 while gallery images use it; benefits cascade; inquiries keep a null service; both images queued for deletion). A new name clears the gallery cache. `ServiceBenefitController`: `/spa-services/{spaService}/benefits` list/add/PATCH/delete + `PUT .../order`, with `scopeBindings()` (another service's benefit is 404, prevents IDOR). No pagination, no cache. `spa_services` (name unique, max 100), `service_benefits` |
| Gallery (implemented, tests in `tests/Feature/Gallery`) | One `GalleryImageController`. Public `GET /gallery-images` (all images with their service, newest first, no pagination, cached in `GalleryImageService`; SpaServices calls its `clearCache()` when a service name changes). Admin `/gallery-images`: add (one image, Standard profile, folder `gallery`), PATCH (service and/or image), delete. No ordering. `gallery_images` (each linked to a service) |
| Collection (implemented, tests in `tests/Feature/Collection`) | One `ProductController`. Public `GET /products` (all, in order, no pagination, no cache). Admin: add (name max 100, description max 1000, optional price 0-99999999.99 with 2 decimals, image required; Standard, folder `collection`), PATCH (null price = "Price on Request"), `PUT /products/order`, delete (image queued for deletion). `products` |
| Testimonials (implemented, tests in `tests/Feature/Testimonials`) | Public `POST /testimonials`: anyone (admins too, no exception), always starts `pending`, optional photo (Standard, folder `testimonials`), `throttle:testimonials` (`TESTIMONIALS_MAX_PER_HOUR` per IP), honeypot `website`, never echoed back. Approved ones are **not shown on the public site** (the live site shows none); they are for the dashboard only. Admin: paginated list newest first (`PAGINATION_TESTIMONIALS_PER_PAGE`, 10) with `?status=`, show, PATCH `status` only (the visitor's words never change), delete. `testimonials` (rating 1-5) |
| Inquiries (implemented, tests in `tests/Feature/Inquiries`) | Public `POST /inquiries` (`throttle:inquiries`: `INQUIRIES_MAX_PER_HOUR` per IP; honeypot field `website`: a bot gets the same 201 but nothing is saved; the answer never echoes the inquiry). Admin: paginated list newest first (`PAGINATION_INQUIRIES_PER_PAGE`, 10) with `?is_read=true\|false` and `?name=` (contains), show (does not mark read), PATCH `is_read`, delete. `inquiries` (name, email, country_code, phone, optional service, message, is_read). No emails to admins for now |
| PageBanners (implemented, tests in `tests/Feature/PageBanners`) | `PageBannerKey` enum (gallery, contact, services, collection; titles in the enum, rows from the seeder). Public `GET /page-banners` (all 4, `image_url` null until uploaded, no cache). Admin `PATCH /page-banners/{key}` (image only, FullWidth, folder `page-banners`). `page_banners` |
| Team (implemented, tests in `tests/Feature/Team`) | Public `GET /team-members` (all, in the order added; no pagination, no reordering, no cache). Admin: add (name, role, photo all required; Standard, folder `team`), PATCH, delete. `team_members` |

The admin dashboard home is not a feature: its counts come from each feature's list endpoints.

## Auth decisions

- Only admins have accounts; there is no public sign-up. Any logged-in admin can create, edit and
  delete admins. The first admin is created by a seeder that reads its email and password from `.env`.
- The React app stays logged in with Sanctum's cookie (SPA) mode, not bearer tokens in JavaScript.
  This needs CSRF protection and the frontend on the same domain as the API or a subdomain of it.
- One error message for a wrong email or password; never return the password or remember token.
- The `sessions.user_id` column keeps Laravel's name (its session handler requires it) and holds the admin_id.
- Implemented: `POST /api/auth/login` (failed tries per email+IP and per-IP requests a minute are limited;
  the numbers are `AUTH_LOGIN_*` in `.env` → `config/rate_limits.php` `login`; the per-IP limiter is
  `throttle:login` in `RateLimitServiceProvider`), `POST /api/auth/logout`, `GET /api/auth/me`. Login from an origin outside
  `SANCTUM_STATEFUL_DOMAINS` gets 403. Tests: `tests/Feature/Auth/AuthTest.php`.
- The frontend must call `GET /sanctum/csrf-cookie` first, send requests with credentials, and send the
  `XSRF-TOKEN` cookie back as the `X-XSRF-TOKEN` header. `FRONTEND_URL` sets the allowed CORS origin.
- Admins (implemented, `tests/Feature/Admins/AdminsTest.php`): explicit routes behind auth, edit is PATCH.
  Emails are saved in lowercase by a mutator in the `Admin` model; `LoginData` lowercases the login email
  (Laravel's `TrimStrings` middleware already trims input; MySQL compares emails case-insensitively). Password rule is
  `Password::defaults()` (min 8, letters and numbers) in `AppServiceProvider`. Not sending a password on update
  keeps the old one (a null password is a 422). A new password rotates the remember token and deletes that admin's other sessions.
  Deleting: not yourself and never the last admin (`abort(409)`); a deleted admin's sessions are removed.
- `Admin` has no `HasApiTokens` (no bearer tokens). The `personal_access_tokens` table stays because
  Sanctum's guard looks there when a request sends a bearer header; it then answers 401.

## Database and model conventions

- Every model declares `protected $table` and `protected $primaryKey`. Keys are named `<model>_id`
  (`spa_service_id`, `admin_id`), never `id`. Relationships must name both keys explicitly,
  e.g. `hasMany(ServiceBenefit::class, 'spa_service_id', 'spa_service_id')`.
- `$fillable` (and `$hidden`) are class properties with one column per line, not PHP attributes.
- `key` columns are fixed identifiers used by code; `title` columns are display text.
- Deleting a service: benefits are deleted with it; it is blocked while it has gallery images (the
  service layer must return a clear message); its inquiries are kept with `spa_service_id` set to null.
- Only one phone may be primary: the service unsets the old one.
- Seeders create predefined rows with `firstOrCreate`, so running them again changes nothing.
- Sample-data seeders for local development (`TestimonialSeeder`, `BusinessInfoSeeder`, `ExtraServiceSeeder`,
  `InquirySeeder`) are not called by `DatabaseSeeder`, so production never gets them; run each with
  `php artisan db:seed --class=...`. Invented data only (`.test` / `example.com`), no images. They fill a table only
  while it is empty (testimonials: skip existing name + message) and clear the related public cache.
- Slider limit: at most `HOME_MAX_SLIDERS_PER_TYPE` (10) per type (`config/home_content.php`), `abort(409)`.
- `sort_order` + reorder endpoint (decided): sliders, phones, contact details and social links have them.
  Services, benefits (per service) and products have them too. Extra services do not (yet). Gallery images, team members and testimonials have no ordering (user's decision).

## Checklist from the user's mentor

Bring up the items that apply to the feature being built. Not every item fits every feature.

**Laravel practices**
- Follow Laravel naming conventions; use Eloquent relationships instead of repeated queries.
- Validation in Form Requests; responses through API Resources; access rules in middleware, Policies
  or Gates. Prefer built-in Laravel features to extra packages.
- Thin controllers. Services only for real or reused business logic. Avoid unnecessary layers,
  interfaces and repositories.
- Use database transactions when several writes depend on each other.
- Use dependency injection and the service container instead of creating dependencies by hand.
- Use events and listeners for side effects (emails, notifications) when they make sense.
- Write feature and unit tests for important behavior; avoid duplication; meaningful Git commits.

**Security**
- Authentication (who you are) is separate from authorization (what you may do). Check permissions on
  every request; prevent IDOR (changing an ID in a URL to reach someone else's data).
- Validate all input. No user input in raw SQL; use Eloquent, the query builder or bindings.
- Mass assignment: only `$fillable` columns, never pass all request data blindly.
- Never commit `.env`; no hard-coded secrets; HTTPS; `APP_DEBUG=false` in production; no internal
  error details to users; hash passwords.
- CSRF for cookie-based forms; escape untrusted output (XSS); validate uploaded files by real type,
  size and content, not only the extension.
- API: Sanctum tokens, rate limiting (public forms are spammed on the live site: also add a honeypot),
  token expiry and revocation, no sensitive data in responses.

**Performance**
- Avoid N+1 queries: eager load with `with()`.
- Index columns used in WHERE, JOIN and ORDER BY; select only needed columns; paginate lists; no
  queries inside loops; `chunkById()` for large data.
- Cache rarely changing data (most public site content) and clear the cache when it changes.
- Queue slow work (emails, image processing).
- `php artisan optimize` for production; measure before optimizing.

**Testing**
- `tests/TestCase.php` binds `tests/Fakes/FakeImageStorage` (in memory) for every test, so no test calls
  ImageKit, and calls `Http::preventStrayRequests()`. `fakeImage(width, height)` makes a real PNG with GD
  (default 1600 × 900 passes every profile). Laravel's fake files report their type from the name, so
  content checks are tested with real `UploadedFile`s.

**Feature-based architecture**
- Keep clear feature boundaries; communication between features is fine, without extra interfaces.
- Shared code (services, DTOs, enums, traits) only when it has a clear purpose.
- Let each feature's structure grow with its real complexity.
