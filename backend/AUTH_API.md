# Authentication API

Laravel Breeze API controllers use Sanctum bearer tokens. Send JSON with `Accept: application/json` and `Content-Type: application/json`. For protected requests, send `Authorization: Bearer <token>`. Use HTTPS outside local development.

| Method and path | Required input | Result |
| --- | --- | --- |
| POST /api/register | name, email, password, password_confirmation, optional role, headline and bio | 201 with user. Sign in separately. |
| POST /api/login | email, password | 200 with user, access_token, expires_in, refresh_token and token_type |
| GET /api/user | Access token | Current active user |
| POST /api/refresh | Refresh token as bearer | New pair. Discard both previous tokens. |
| POST /api/logout | Access token | 204. Revokes this login's token pair. |
| POST /api/forgot-password | email | 200 with the same message for known and unknown addresses |
| POST /api/reset-password | email, token, password, password_confirmation | 200. Revokes all tokens. |
| PUT /api/password | Access token, current_password, password, password_confirmation | 204. Sign in again on all devices. |
| GET /api/verify-email/{id}/{hash} | Complete signed URL from email including query string | 200 with verification status |
| POST /api/email/verification-notification | Access token | Sends another link if unverified |

Registration defaults to student. An instructor starts pending and needs admin approval before login. Admin registration is disabled. Email verification is available and does not gate login. Access tokens last 15 minutes. Refresh tokens last 30 days and rotate on each refresh.

### Refresh token in the React app

The React app sends `X-Refresh-Cookie: 1` with login and refresh. Then the refresh token comes back in an httpOnly cookie (`refresh_token`, path `/api`) and not in the JSON. `POST /api/refresh` without a bearer token reads this cookie. `POST /api/logout` deletes it.

### Protect a route by role

`Route::get(...)->middleware(['auth:sanctum', EnsureActiveRole::class.':instructor'])`. Add more roles with a comma: `':instructor,admin'`.

## Local setup

From the backend directory run `composer install`. On a fresh checkout copy `.env.example` to `.env`, generate a key with `php artisan key:generate` and create an empty `database/database.sqlite` if using SQLite. Run `php artisan migrate` and `php artisan serve --host=localhost`.

Set APP_URL to the actual API origin so signed links use the right host. With MAIL_MAILER=log, read local verification and password reset links in storage/logs/laravel.log. Configure a mail provider for real delivery. The reset email points to `{FRONTEND_URL}/password-reset/{token}?email=...`. The client must submit that token and decoded email with the new password to the reset endpoint. This API does not render a reset form.

Run `php vendor/bin/phpunit --filter AuthenticationApiTest` for the authentication tests.
