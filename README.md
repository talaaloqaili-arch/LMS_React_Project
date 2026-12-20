# Floor Ready

A training platform for store and restaurant staff. Learners take short lessons and practical tests, instructors build the courses, and the admin runs the platform. AI helps with writing, grading, studying and reading the numbers.

![The landing page: the team behind a moving checkout belt](docs/screenshots/landing.jpg)

**Built with:** Laravel 13, Sanctum, React 19, Redux Toolkit, Vite, Three.js, Stripe and Google Gemini.

**On this page:** [Screenshots](#screenshots) | [Run the project](#run-the-project) | [Demo accounts](#demo-accounts) | [Keys](#keys) | [AI features](#where-ai-helps) | [Folders](#folders) | [Team](#team)

## Screenshots

### Landing page

The visitor scrolls through one day in a store. The people and the products are real 3D, and the visitor can answer an angry customer.

| The customer is waiting | Courses to start today |
| --- | --- |
| ![An upset customer and three possible replies](docs/screenshots/landing-customer.jpg) | ![The assistant robot and the featured courses](docs/screenshots/landing-courses.jpg) |

### Learner

| Catalog | One course |
| --- | --- |
| ![Course catalog with filters](docs/screenshots/catalog.jpg) | ![Course page with lessons and price](docs/screenshots/course.jpg) |
| **My courses, with courses picked by AI** | **Course player with the study assistant** |
| ![My courses](docs/screenshots/my-courses.jpg) | ![Course player](docs/screenshots/player.jpg) |
| **Test** | **Result** |
| ![Test with a scenario question](docs/screenshots/quiz.jpg) | ![Test result](docs/screenshots/quiz-result.jpg) |
| **Progress** | **Payment** |
| ![Learner progress](docs/screenshots/progress.jpg) | ![Payment page](docs/screenshots/payment.jpg) |

### Instructor

| Dashboard | Test editor, with AI |
| --- | --- |
| ![Instructor dashboard](docs/screenshots/instructor-dashboard.jpg) | ![Test editor with the AI question writer](docs/screenshots/quiz-editor.jpg) |
| **Grading** | **Students** |
| ![Grading a written answer](docs/screenshots/grading.jpg) | ![List of students](docs/screenshots/students.jpg) |
| **Questions from the learners** | **Log in** |
| ![Q&A board](docs/screenshots/questions.jpg) | ![Log in page](docs/screenshots/login.jpg) |

### Admin

| Dashboard | Instructor approvals |
| --- | --- |
| ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) | ![An instructor who waits for approval](docs/screenshots/approvals.jpg) |
| **Users** | **Insights** |
| ![Users list](docs/screenshots/users.jpg) | ![Insights about the learners](docs/screenshots/insights.jpg) |

### On a phone

![Three pages on a phone](docs/screenshots/mobile.jpg)

## Run the project

You need PHP 8.4 or newer, Composer and Node 20 or newer.

Backend, in the first terminal:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
php artisan storage:link
php artisan db:seed --class=DemoDataSeeder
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

`DemoDataSeeder` gives the whole team the same courses, students and results. Run it again when you want to go back to the start. It creates the courses of the demo instructors again, so a course that you added with a demo instructor is deleted.

## Demo accounts

The password of all of them is `password`.

| Role | Email | Log in page |
| --- | --- | --- |
| Admin | `admin@lms.test` | `/admin/login` |
| Instructor | `instructor@lms.test` | `/login` |
| Other instructors | `lina.demo@lms.test`, `yousef.demo@lms.test`, `rana.demo@lms.test` | `/login` |
| Student with progress | `sara.demo@lms.test` | `/login` |
| New student | `student@lms.test` | `/login` |

## Keys

They go in `backend/.env` only. Never commit this file. The website works without them, but these features answer with a clear message until you add the key.

| Key | Needed for | Where to get it |
| --- | --- | --- |
| `GEMINI_API_KEY` | The AI features | Google AI Studio |
| `STRIPE_SECRET` | Buying a course (use a test key) | Stripe dashboard, test mode |
| `STRIPE_WEBHOOK_SECRET` | Confirming the payment | Printed by the command below |

To test a payment, keep this command open in a third terminal, then pay with the card `4242 4242 4242 4242`, any future date and any CVC:

```bash
stripe listen --events checkout.session.completed --forward-to localhost:8000/api/v1/webhooks/stripe
```

Emails, such as the password reset, are written in `backend/storage/logs/laravel.log`.

## What each role can do

**Learner:** finds a course, joins it or buys it, follows the lessons, takes the tests, sees the grades and feedback, earns points and badges, asks on the Q&A board, and rates the course and the instructor.

**Instructor:** registers and waits for approval, builds courses, lessons and quizzes, grades the written answers, follows the students, and answers the questions.

**Admin:** approves instructors, manages the users, deletes bad reviews, and reads the reports and insights.

**Everybody** has a "My account" page to change the name and the password.

The prices are in Jordanian dinar (JOD).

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
| `frontend/src/api.js` | The only axios file. Every request to the backend uses it |
| `frontend/src/store` | Redux: `dataSlice` has the data of the pages, and the pages read it with `useData(address)`. The login is in `frontend/src/auth/authSlice.js` |
| `frontend/src/pages/public` | Landing page, login and register |
| `frontend/src/pages/student` | Catalog, player, quizzes, progress, payment |
| `frontend/src/instructor`, `frontend/src/admin` | The instructor and admin pages |
| `frontend/src/community`, `frontend/src/ai` | Reviews, Q&A board and AI parts |
| `frontend/src/styles/theme.css` | The shared look of all the pages |
| `frontend/src/utils/scenes.js` | The color and the 3D picture of each page |

## Check your work before a pull request

```bash
cd backend && php artisan test
cd frontend && npm run lint && npm run build
```

## Team

Tala, Besan, Zaid, Fouad and Abdullah. Orange Coding Academy, 2026.
