# Floor Ready

A training system that a store or restaurant company buys for its own staff. The admin of the company adds the courses and the employees, and the employees take short lessons and practical tests. Every course is free for the employees. AI helps with writing tests, grading, studying and finding what to improve.

![The landing page: the team behind a moving checkout belt](docs/screenshots/landing.jpg)

**Built with:** Laravel 13, Sanctum, React 19, Redux Toolkit, Vite, Three.js and Google Gemini.

**On this page:** [Screenshots](#screenshots) | [Run the project](#run-the-project) | [Demo accounts](#demo-accounts) | [Keys](#keys) | [Roles](#what-each-role-can-do) | [AI features](#where-ai-helps) | [Folders](#folders) | [Team](#team)

## Screenshots

### Landing page

The visitor scrolls through one day in a store. The people and the products are real 3D, and the visitor can answer an angry customer.

| The customer is waiting | Courses to start today |
| --- | --- |
| ![An upset customer and three possible replies](docs/screenshots/landing-customer.jpg) | ![The assistant robot and the featured courses](docs/screenshots/landing-courses.jpg) |

### Employee

| Catalog | One course |
| --- | --- |
| ![Course catalog with filters](docs/screenshots/catalog.jpg) | ![Course page with the lessons](docs/screenshots/course.jpg) |
| **My courses, with courses picked by AI (opened)** | **Course player with the study assistant (opened)** |
| ![My courses](docs/screenshots/my-courses.jpg) | ![Course player](docs/screenshots/player.jpg) |
| **Test** | **Result** |
| ![Test with a scenario question](docs/screenshots/quiz.jpg) | ![Test result](docs/screenshots/quiz-result.jpg) |
| **Progress** | **Log in** |
| ![Learner progress](docs/screenshots/progress.jpg) | ![Log in page](docs/screenshots/login.jpg) |

### Admin

| Dashboard | Courses |
| --- | --- |
| ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) | ![The list of the courses](docs/screenshots/admin-courses.jpg) |
| **Test editor, with the AI question writer (opened)** | **Grading** |
| ![Test editor with the AI question writer](docs/screenshots/quiz-editor.jpg) | ![Grading a written answer](docs/screenshots/grading.jpg) |
| **Learner progress** | **Questions from the employees** |
| ![Progress of every employee](docs/screenshots/students.jpg) | ![Q&A board](docs/screenshots/questions.jpg) |
| **Employees, with the Add employee window** | **Insights, with Find what to improve (opened)** |
| ![Employees list](docs/screenshots/users.jpg) | ![Insights about the learners](docs/screenshots/insights.jpg) |
| **Reports** | |
| ![Training report of a period](docs/screenshots/reports.jpg) | |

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

`DemoDataSeeder` gives the whole team the same courses, employees and results. Run it again when you want to go back to the start. It deletes the demo courses and creates them again. Courses with other names do not change.

## Demo accounts

The password of all of them is `password`.

| Role | Email | Log in page |
| --- | --- | --- |
| Admin | `admin@lms.test` | `/admin/login` |
| Employee with progress | `sara.demo@lms.test` | `/login` |
| New employee | `student@lms.test` | `/login` |

There is no sign up page. The admin adds a new employee from **Employees > Add employee** and gives him his first password. The employee can change it from **My account**.

## Keys

It goes in `backend/.env` only. Never commit this file. The website works without it, but the AI features answer with a clear message until you add the key.

| Key | Needed for | Where to get it |
| --- | --- | --- |
| `GEMINI_API_KEY` | The AI features | Google AI Studio |

Emails, such as the password reset, are written in `backend/storage/logs/laravel.log`.

## What each role can do

There are two roles. In the database the employee has the role `student`.

**Employee:** finds a course, joins it, follows the lessons, takes the tests, sees the grades and feedback, earns points and badges, and asks on the Q&A board.

**Admin:** adds the employees, builds the courses, lessons and tests, grades the written answers, follows the progress of every employee, answers the questions, and reads the insights and reports. A company can have more than one admin.

**Everybody** has a "My account" page to change the name and the password.

## Where AI helps

| Feature | Page |
| --- | --- |
| Study assistant that answers from the lessons of the course | Course player |
| Courses picked for the employee, with the reason | My courses |
| Draft questions from the lessons | Test editor |
| Suggested grade and feedback. The admin decides | Grading |
| Find what to improve: the weak courses, tests and questions, with one action for each | Insights |

The AI boxes are closed at first, so they do not fill the page. A click on the title opens them.

## Folders

| Path | What is inside |
| --- | --- |
| `backend/app/Http/Controllers/Api` | The API controllers |
| `backend/app/Services` | AI, insights and other logic |
| `backend/routes` | One file for each area, all loaded from `api.php` |
| `frontend/src/api.js` | The only axios file. Every request to the backend uses it |
| `frontend/src/store` | Redux: `dataSlice` has the data of the pages, and the pages read it with `useData(address)`. The login is in `frontend/src/auth/authSlice.js` |
| `frontend/src/pages/public` | Landing page |
| `frontend/src/pages/student` | Catalog, player, tests, progress |
| `frontend/src/admin` | The admin pages. The course pages (editor, grading, questions) are in `admin/courses` |
| `frontend/src/community`, `frontend/src/ai` | Q&A board and AI parts. `ai/AiPanel.jsx` is the box that opens and closes |
| `frontend/src/styles/theme.css` | The shared look of all the pages |
| `frontend/src/utils/scenes.js` | The color and the 3D picture of each page |

## Check your work before a pull request

```bash
cd backend && php artisan test
cd frontend && npm run lint && npm run build
```

## Team

Tala, Besan, Zaid, Fouad and Abdullah. Orange Coding Academy, 2026.
