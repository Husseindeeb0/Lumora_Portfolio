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
  every feature looks the same. Routes are always written out explicitly (no `apiResource`). Service methods use descriptive names: `getAdmins`, `createAdmin`,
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
    `save(StoredImage)`, deletes the new file if saving fails and the old one after commit. A failed delete
    is logged (`report()`), never shown to the admin. `delete(fileId)`, `url(path)`.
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
  - Next: a queued background job for deletes (with retries); where jobs live is still to be discussed.
- Rate limiting: every named limiter is in `app/Providers/RateLimitServiceProvider.php`, every number in
  `config/rate_limits.php` (from `.env`). Counters live in the cache.
- Every number that may change (limits, sizes, counts, timeouts) goes in `.env` through a config file.
- PHP settings (`C:\php\php.ini` locally, the server's php.ini in production): `upload_max_filesize = 10M`,
  `post_max_size = 25M` (above our 5 MB rule so Laravel can answer with a clear message),
  `memory_limit = 256M`, `extension=gd`, `extension=exif`, and `curl.cainfo` / `openssl.cafile` pointing
  to a CA bundle (`C:/php/extras/ssl/cacert.pem`) so HTTPS calls work.
- Laravel Boost is installed (dev only): guidelines in `backend/CLAUDE.md`, MCP server in the root `.mcp.json`.
- File uploads on update are sent as POST with `_method=PUT` or `_method=PATCH` (PHP reads files only on
  POST). Images are fields of their normal update endpoint, not separate endpoints. Use PATCH when a
  form changes only part of a record.
- Caching (approved for the public homepage only): Laravel's built-in `Cache` with `CACHE_STORE=database`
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
| BusinessInfo | `phones` (is_primary), `contact_details` (type email/location), `social_links`, `working_hours` (day 1 = Monday ... 7 = Sunday; a missing day is closed) |
| SpaServices | `spa_services` (short and long description, main and side image), `service_benefits` |
| Gallery | `gallery_images` (each linked to a service) |
| Collection | `products` (price optional; none shows "Price on Request") |
| Testimonials | `testimonials` (rating 1-5, status pending/approved/rejected, starts pending) |
| Inquiries | `inquiries` (messages from the contact form, is_read) |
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
- Open question: add `sort_order` to services, benefits, extra services, gallery images, products,
  team members, phones and social links (only sliders and work steps have it now). The user said
  sorting is important.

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
