# Lumora Portfolio

A clone of https://lumora-sl.com (a spa and beauty center): the public site plus its admin dashboard.
It copies the existing features, data, colors and animations. The UI may be improved, but nothing is
removed or redesigned without the user's approval. Never change anything on the live site or its admin.

- `backend/`: Laravel 13, Sanctum (cookie/SPA auth), Eloquent, MySQL locally (tests use in-memory SQLite).
- `frontend/`: React 19 + Vite, JavaScript, Tailwind CSS v4, React Router, RTK Query, lucide-react.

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
- Inside a feature, `Requests/`, `DTOs/` and `Resources/` have one subfolder per model (e.g.
  `Requests/Sliders/StoreSliderRequest.php`). Controllers and Services stay flat. One controller and one
  service per table; a feature can have several.
- Flow: Request (validation) → DTO (typed input) → Service (business logic) → Model → Resource (JSON).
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
  `post_max_size = 25M` (above our 5 MB rule so Laravel can answer with a clear message),
  `memory_limit = 256M`, `extension=gd`, `extension=exif`, and `curl.cainfo` / `openssl.cafile` pointing
  to a CA bundle (`C:/php/extras/ssl/cacert.pem`) so HTTPS calls work.
- Laravel Boost is installed (dev only): guidelines in `backend/CLAUDE.md`, MCP server in the root `.mcp.json`.
- **Edit endpoints use PATCH** (the user's rule): only the fields sent change (`sometimes` rules, a DTO
  with null = "not sent"). `PUT` is only for replacing a whole list, like `PUT /<resource>/order`.
  Some older edit endpoints still use PUT (Admins, sliders, work steps, stats, extra services,
  BusinessInfo) until the user decides to convert them.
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
- Features may use another feature's model directly. Gallery and Inquiries depend on SpaServices,
  never the reverse. No repository layer: Eloquent is enough.

## Features

| Feature | Tables |
|---|---|
| Auth | No tables. Login, logout, current admin ("me"). Session cookie auth |
| Admins | `admins` (model `Admin`, also the auth model). List, add, edit, delete. Editing your own profile uses the same edit endpoint |
| HomeContent (implemented, tests in `tests/Feature/HomeContent`) | Public `GET /home` (one cached response for the whole page). Admin: one `PATCH /home-content` for all its texts and both images (only sent fields change; no separate image endpoints), and separate CRUD per table. `StatKey` enum. `home_contents` (one row: about_text, about_image, mission, vision, services_section_title, extra_services_background), `sliders` (type desktop/mobile), `work_steps` (3 predefined), `stats` (4 predefined, by `key`), `extra_services` |
| BusinessInfo (implemented, tests in `tests/Feature/BusinessInfo`) | Public `GET /business-info` (cached like `/home`: phones, emails, locations, social links, working hours). Admin: CRUD per table + `PUT /<table>/order`. `phones` (exactly one `is_primary` while phones exist: the first is primary, marking another moves it, deleting the primary passes it to the first remaining; unmarking the primary is a 409), `contact_details` (type email/location; email values must be valid emails), `social_links` (`SocialPlatform` enum, each platform once, http/https URLs), `working_hours` (`Weekday` enum, day 1 = Monday ... 7 = Sunday, each day once, `HH:MM`, closes after opens; a missing day is closed). No seeder: the user wants it empty for now |
| SpaServices | `spa_services` (short and long description, main and side image), `service_benefits` |
| Gallery (implemented, tests in `tests/Feature/Gallery`) | Public `GET /gallery` (all images with their service, newest first, no pagination, cached by `GalleryPageService`; SpaServices must clear it when a service name changes). Admin `/gallery-images`: list, add (one image, Standard profile, folder `gallery`), PATCH (service and/or image), delete. No ordering. `gallery_images` (each linked to a service) |
| Collection | `products` (price optional; none shows "Price on Request") |
| Testimonials | `testimonials` (rating 1-5, status pending/approved/rejected, starts pending) |
| Inquiries (implemented, tests in `tests/Feature/Inquiries`) | Public `POST /inquiries` (`throttle:inquiries`: `INQUIRIES_MAX_PER_HOUR` per IP; honeypot field `website`: a bot gets the same 201 but nothing is saved; the answer never echoes the inquiry). Admin: paginated list newest first with `?is_read=true\|false`, show (does not mark read), PATCH `is_read`, delete. `inquiries` (name, email, country_code, phone, optional service, message, is_read). No emails to admins for now |
| PageBanners | `page_banners` (4 predefined pages by `key`; only the image is editable) |
| Team | `team_members` |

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
- Admins (implemented, `tests/Feature/Admins/AdminsTest.php`): `apiResource('admins')` behind auth.
  Emails are saved in lowercase by a mutator in the `Admin` model; `LoginData` lowercases the login email
  (Laravel's `TrimStrings` middleware already trims input; MySQL compares emails case-insensitively). Password rule is
  `Password::defaults()` (min 8, letters and numbers) in `AppServiceProvider`. An empty password on update
  keeps the old one. A new password rotates the remember token and deletes that admin's other sessions.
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
- Slider limit: at most `HOME_MAX_SLIDERS_PER_TYPE` (10) per type (`config/home_content.php`), `abort(409)`.
- `sort_order` + reorder endpoint (decided): sliders, phones, contact details and social links have them.
  Still to add when those features are built: services, benefits, extra services, products, team
  members. Gallery images have no ordering (user's decision).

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
