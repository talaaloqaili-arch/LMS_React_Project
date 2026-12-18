# Floor Ready

A training platform for store and restaurant staff. Learners take short lessons and practical tests, instructors build the courses, and the admin runs the platform. AI helps with writing, grading, studying and reading the numbers.

Laravel API (`backend`) and React (`frontend`).

## Run the project

You need PHP 8.4 or newer, Composer and Node 20 or newer.

Backend, in the first terminal:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan db:seed --class=DemoStudentsSeeder
php artisan db:seed --class=DemoCommunitySeeder
php artisan storage:link
php artisan serve
```

Frontend, in the second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The frontend sends every `/api` request to port 8000. To use another port, set `BACKEND_URL` before `npm run dev`.

If you already have the project, run `composer install`, `npm install` and `php artisan migrate` after every pull.

## Demo accounts

The password of all of them is `password`.

| Role | Email | Log in page |
| --- | --- | --- |
| Admin | `admin@lms.test` | `/admin/login` |
| Instructor | `instructor@lms.test` | `/login` |
| Student with progress | `sara.demo@lms.test` | `/login` |
| New student | `student@lms.test` | `/login` |

## Keys

They go in `backend/.env` only. Never commit this file. The website works without them, but these features answer with a clear message until you add the key.

| Key | Needed for | Where to get it |
| --- | --- | --- |
| `GEMINI_API_KEY` | The AI features | Google AI Studio |
| `STRIPE_SECRET` | Buying a course (use a test key) | Stripe dashboard, test mode |
| `STRIPE_WEBHOOK_SECRET` | Confirming the payment | Stripe CLI or dashboard |

Emails, such as the password reset, are written in `backend/storage/logs/laravel.log`.

## What each role can do

**Learner:** finds a course, joins it or buys it, follows the lessons, takes the tests, sees the grades and feedback, earns points and badges, asks on the Q&A board, and rates the course and the instructor.

**Instructor:** registers and waits for approval, builds courses, lessons and quizzes, grades the written answers, follows the students, and answers the questions.

**Admin:** approves instructors, manages the users, and reads the reports and insights.

## Where AI helps

| Feature | Page |
| --- | --- |
| Study assistant that answers from the lessons of the course | Course player |
| Courses picked for the learner, with the reason | My courses |
| Draft questions from the lessons | Quiz editor |
| Suggested grade and feedback. The instructor decides | Grading |
| Explanation of the numbers, with the next step | Instructor dashboard, admin insights |

## Folders

| Path | What is inside |
| --- | --- |
| `backend/app/Http/Controllers/Api` | The API controllers |
| `backend/app/Services` | AI, payment and other logic |
| `backend/routes` | One file for each area, all loaded from `api.php` |
| `frontend/src/store` | Redux: `authSlice` and `coursesSlice` |
| `frontend/src/pages/public` | Landing page, login and register |
| `frontend/src/pages/student` | Catalog, player, quizzes, progress, payment |
| `frontend/src/instructor`, `frontend/src/admin` | The instructor and admin pages |
| `frontend/src/community`, `frontend/src/ai` | Reviews, Q&A board and AI parts |

## Check your work before a pull request

```bash
cd backend && php artisan test
cd frontend && npm run lint && npm run build
```

## Team

Tala, Besan, Zaid, Fouad and Abdullah. Orange Coding Academy, 2026.
