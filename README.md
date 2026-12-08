# CampusMate

**A smart student assistant that looks at your attendance, deadlines, and placement preparation, and tells you what to do today.**

- Live demo: https://campusmate-kappa.vercel.app/
- Repository: https://github.com/Vishvajeet21/campusmate
- Challenge: Campus & Industries: Building Smarter Ecosystems (Hack2Skill)
- Chosen vertical: **Campus**

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Chosen Vertical and Persona](#chosen-vertical-and-persona)
3. [Solution Overview](#solution-overview)
4. [Key Features](#key-features)
5. [How the Assistant Makes Decisions](#how-the-assistant-makes-decisions)
6. [Worked Example](#worked-example)
7. [Approach and Architecture](#approach-and-architecture)
8. [Tech Stack](#tech-stack)
9. [Project Structure](#project-structure)
10. [How to Run Locally](#how-to-run-locally)
11. [How to Run Tests](#how-to-run-tests)
12. [Security and Privacy](#security-and-privacy)
13. [Accessibility](#accessibility)
14. [Assumptions](#assumptions)
15. [Limitations](#limitations)
16. [Future Improvements](#future-improvements)

---

## Problem Statement

Students manage three high-stakes things at once:

1. **Attendance**, where a minimum percentage (commonly 75%) decides exam eligibility.
2. **Assignments and exams**, with different deadlines, weightage, and effort.
3. **Placement preparation**, which needs steady work on DSA, aptitude, projects, communication, and CS fundamentals.

These are usually tracked in separate notes, spreadsheets, and apps. Nothing combines them or tells the student what matters **today**, so problems (a subject slipping below the attendance limit, two exams on the same day, a neglected skill) are noticed too late.

## Chosen Vertical and Persona

**Vertical:** Campus (student utilities, academic assistance, placement preparation, and analytics).

**Persona:** A college student who has limited time each day and needs help deciding what to do first.

## Solution Overview

CampusMate is a web app that combines four tools and one decision layer:

- An **Attendance Risk Predictor**
- A **Study and Deadline Planner**
- A **Placement Readiness Tracker**
- A **Resume vs Job Description Matcher**
- A unified **Dashboard** that turns all of the above into a single **Student Health Score**, a plain-language summary, prioritized alerts with reasons, and a "Today's Plan" of concrete actions

The assistant is **rule-based and transparent**. Every alert and score can be traced back to the numbers behind it.

## Key Features

### Unified Dashboard
- Time-based greeting and today's date
- **Student Health Score** (0 to 100) with a label: Excellent, Good, Needs Focus, or At Risk
- One-sentence summary explaining the score in plain language
- Contribution bars showing how attendance, planner, and placement each add to the score
- Three summary cards with progress bars and status chips (icon plus text)
- **Today's Focus**: the top alerts, each with a "Why?" line showing the numbers behind it and a link to the relevant page
- **Upcoming Deadlines**: the next three incomplete tasks by priority, with days left
- **Today's Plan**: three to five concrete actions for today, built from alerts and the study plan
- Friendly empty state and a positive "on track" state

### Attendance Risk Predictor
- Add, edit, and delete subjects with attended and total classes
- Editable minimum percentage (default 75%, range 50 to 100)
- For each subject: how many more classes can be skipped, or how many must be attended to reach the minimum
- Risk levels with icon and text: **Safe**, **Warning**, **Danger**
- Bar chart of attendance per subject with a threshold line
- Log attendance quickly with Present and Absent buttons

### Study and Deadline Planner
- Tasks with type (assignment or exam), due date, weightage (1 to 10), and estimated effort in hours
- **Priority scoring** from days until due, weightage, and effort. Overdue tasks rank highest
- **Clash detection**: more than 8 estimated hours on one day, or two or more exams on the same day
- **7-day study plan** from a configurable hours-per-day setting (default 4). Earliest deadlines are scheduled first, and hours that do not fit are reported
- Progress tracking of completed versus planned hours

### Placement Readiness Tracker
- Skills in five categories: DSA, Aptitude, Projects, Communication, CS Fundamentals
- Each skill has a current level (0 to 5), target level (1 to 5), and weight (1 to 5)
- Weighted **readiness score**, **radar chart** by category, and ranked **skill-gap list**
- **Weekly plan** that distributes your hours per week (default 10) across the biggest gaps in proportion to gap size, rounded to 0.5 hours
- Application pipeline for tracking companies, roles, and deadlines

### Resume vs Job Description Matcher
- Paste a resume and a job description (up to 10,000 characters each)
- Match percentage, matched keywords, and missing keywords from a built-in skill dictionary
- Word-boundary matching, so "Java" does not match "JavaScript"
- Runs entirely in the browser. Nothing is uploaded

### Quality and Safety Features
- Input validation and sanitization on every form
- Validation of saved data on load, with safe migration of older saved data
- Error boundary with a recovery option, and a 404 page
- Sample data with dates relative to today, so the planner never starts out "overdue"

## How the Assistant Makes Decisions

All decision logic lives in pure, testable functions in `src/utils`.

### 1. Attendance
- `classesCanSkip`: the number of future classes that can be missed while staying at or above the minimum
- `classesNeeded`: the number of consecutive classes that must be attended to reach the minimum
- `riskLevel`: **Safe** at 80% or above, **Warning** from 75% up to 80%, **Danger** below 75% (when the minimum is 75%)
- Edge cases handled: zero classes, attended greater than total, negative or invalid numbers

### 2. Planner
- `priorityScore`: a higher score for closer deadlines, higher weightage, and more effort. Overdue tasks get the highest scores
- `detectClashes`: flags heavy days and exam collisions
- `generateStudyPlan`: spreads each incomplete task's remaining effort across the days before its due date, earliest deadline first, within your daily hour limit, and reports any hours that cannot fit

### 3. Placement
- `readinessScore`: weighted average of current level against target level, using each skill's weight
- `skillGaps`: skills below target, sorted by the largest gap
- `weeklyPlan`: splits weekly hours across the top gaps in proportion to gap size
- `categoryBreakdown`: readiness percentage per category (feeds the radar chart)

### 4. Student Health Score

```
Health Score = 35% Attendance + 35% Planner + 30% Placement
```

- **Attendance (35%)** comes from how subjects compare with the minimum percentage
- **Planner (35%)** combines task progress and deadline pressure
- **Placement (30%)** is the weighted readiness score

| Score | Label |
|---|---|
| Higher scores | Excellent, then Good |
| Middle scores | Needs Focus |
| Lowest scores | At Risk |

Empty data never produces `NaN`. The score handles missing information safely.

### 5. Alerts
`generateAlerts` creates alerts from rules and sorts them by severity (high, then medium, then low). Each alert has a message, a severity, a link to the relevant page, and a **reason** with the numbers behind it. The rules cover:
- Subjects at risk on attendance
- Overdue tasks
- Schedule clashes
- Upcoming exams with low progress
- The biggest placement skill gap

### 6. Summary and Today's Plan
- `summarizeHealth` writes one plain-language sentence explaining the score
- `todaysPlan` combines today's study-plan entries with the top alerts into three to five actions, each with a link and optional hours

## Worked Example

A student has Operating Systems at **72%** attendance with a **75%** minimum, an exam in five days with only a third of planned study hours done, and a weak DSA skill.

The dashboard shows:

- **Score:** 56 out of 100, labelled **Needs Focus**
- **Summary:** a sentence explaining that attendance is below the minimum in some subjects and planned study hours are behind
- **Today's Focus (high severity):** "Operating Systems attendance is 72%: attend the next 3 classes." Below it, the reason: current percentage against the minimum
- **Today's Plan:** a study block for the upcoming exam, plus the attendance action, each linking to the right page

The student sees what to do next without opening four separate tools.

## Approach and Architecture

- **Logic is separate from the UI.** Business rules are pure functions that take "today" as a parameter, so they are deterministic and easy to test.
- **One shared data hook** (`useCampusData`) holds all state. The navbar score and the dashboard score come from the same calculation, so they always match.
- **Defensive data handling.** Saved data is validated on load. If it is corrupted, the app resets to defaults. Older saved data is migrated instead of being wiped.
- **Small components.** Dashboard sections such as Summary Card, Upcoming Deadlines, and Today's Plan are separate components.
- **Browser-only architecture.** No backend, which keeps the app simple, fast, and private.

## Tech Stack

| Area | Technology |
|---|---|
| Language | TypeScript |
| UI | React |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Charts | Recharts |
| Testing | Vitest and React Testing Library |
| Storage | Browser localStorage |
| Deployment | Vercel |

## Project Structure

```
campusmate/
├── src/
│   ├── components/    Navbar, ErrorBoundary, SummaryCard,
│   │                  UpcomingDeadlines, TodaysPlan
│   ├── pages/         Dashboard, Attendance, Planner, Placement,
│   │                  ResumeMatcher, NotFound
│   ├── hooks/         useCampusData (shared state and storage)
│   ├── utils/         attendance, planner, placement, healthScore,
│   │                  resumeMatch, validation
│   ├── data/          sample data (dates relative to today)
│   ├── tests/         unit and component tests
│   ├── types.ts       shared TypeScript types
│   ├── App.tsx        routes and layout
│   └── main.tsx       entry point
├── vercel.json        single-page-app rewrite for deep links
├── package.json
└── README.md
```

## How to Run Locally

Requirements: Node.js 18 or newer, and npm.

```bash
git clone https://github.com/Vishvajeet21/campusmate.git
cd campusmate
npm install
npm run dev
```

Open the local address printed in the terminal (usually http://localhost:5173).

To create a production build:

```bash
npm run build
npm run preview
```

## How to Run Tests

```bash
npm test
```

The test suite covers:
- Attendance math (exactly at the minimum, zero classes, attended greater than total, negative values)
- Planner logic (priority scoring, clashes, study plan, overdue and due-today tasks, hours that do not fit)
- Placement logic (empty lists, skills already at target, a single skill, rounding)
- Health score, summary, alerts, and Today's Plan (empty data, perfect data, many problems)
- Resume matching (empty input, partial match, word boundaries, length limit)
- Validation, data migration, error boundary recovery, 404 page, accessibility behaviour, and dashboard components

## Security and Privacy

- **No backend and no accounts.** Nothing is sent to a server, and no personal data is collected.
- **Data stays in the user's browser** (localStorage). The resume matcher processes text locally.
- **Input handling:** text is trimmed and length-limited, numbers and dates are validated (including real calendar dates), and all values are bounded.
- **No `dangerouslySetInnerHTML`**, no `eval`, and no hardcoded secrets or API keys. Environment files are git-ignored.
- **Safe storage:** all localStorage reads and writes are wrapped in error handling, and invalid stored data is rejected.
- **Resilience:** an error boundary shows a recovery screen instead of a blank page.

## Accessibility

- "Skip to content" link
- Labels on every form field
- Visible keyboard focus styles
- Keyboard-navigable mobile menu (arrow keys, Home, End, Escape)
- Status is never shown by color alone. Risk, severity, and priority chips use icons and text
- Progress bars use the `progressbar` role
- Responsive layout designed to work at 375px width

## Assumptions

- Data is stored in the browser's localStorage under one versioned key. There is no backend, and each browser and device has its own data.
- On first run the app loads **sample data**. Sample dates are relative to today.
- The default attendance minimum is **75%**, and the student can change it from 50% to 100%.
- Health Score weights are **35% attendance, 35% planner, 30% placement**.
- The planner assumes a student can study a configurable number of hours per day (default 4), and treats more than 8 estimated hours on one day as a clash.
- Placement skills are self-assessed on a 0 to 5 scale.
- Resume matching uses a built-in keyword list. It is a quick keyword check, not a full applicant-tracking-system simulation.
- Alerts are **rule-based**, not machine-learning predictions.

## Limitations

- No user accounts or cloud sync. Data is not shared between devices, and clearing browser data removes it.
- No notifications or reminders.
- The resume matcher recognises only the skills in its built-in dictionary.

## Future Improvements

- Google sign-in with cloud sync (for example Firebase) so data follows the student across devices
- Import of timetables and calendars
- Reminders and notifications for deadlines and attendance risk
- Export and import of data (JSON or CSV)
- A larger skill dictionary and synonym handling for the resume matcher
- Optional AI-generated study tips, with the API key kept on a server

---

Built for the **Campus & Industries: Building Smarter Ecosystems** challenge on Hack2Skill.
