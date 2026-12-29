# Smart Student Management System

A responsive academic administration web application built with HTML, CSS, and Vanilla JavaScript to manage student records, calculate attendance and grades automatically, monitor at-risk students, analyze department-wise performance, and export reports.

## Demo Login Credentials

- **Username:** `admin`
- **Password:** `1234`

*(The login page also includes an **Auto-Fill** button for quick college demonstrations.)*

## Key Features

- **Showcase-Ready Sample Data:** Automatically loads 15 realistic student records across all 6 departments (`CSE`, `ECE`, `EEE`, `AIML`, `ME`, `Civil`) on first visit, with a **Load Demo Data** button to reset anytime.
- **Interactive Summary KPI Cards:** Clickable cards for Total Students, Good Performance, Students At Risk, and Top Performers Leaderboard (`marks >= 90%`).
- **Analytics Overview & Visual Charts:**
  - Students by Department & Average Marks bar chart
  - Performance Status stacked breakdown (`Good Performance`, `Needs Improvement`, `At Risk`)
  - Grade Distribution chart (`A+` through `F`)
- **Complete Student CRUD:**
  - Add Student with duplicate-ID and attendance validation
  - View Students with live quick search, sorting (marks, attendance, name), and inline Edit/Delete actions
  - Search Student with rich profile cards
  - Update Student and Delete Student sections
- **Natural-Language Smart Student Filter:**
  - `marks above 90`
  - `attendance below 75`
  - `failed students` (`marks < 35`)
  - `at risk students`
  - `all students`
  - `marks above 90 and attendance below 75`
  - Click any command chip to execute immediately and export filtered results to CSV.
- **Department-wise Management:** Per-department analytics cards (`Total`, `Top Performers`, `Failed`, `Average Marks`, `Average Attendance`), rankings, department smart filter, and CSV export.
- **Attendance Management:** Automatic percentage calculation, progress bars, and `Attendance Shortage` alerts (`< 75%`).
- **Reports, Backup & Print:**
  - Download CSV reports (all students, smart-filtered, or department-filtered)
  - Backup & Import JSON data files
  - Print-friendly report view (`Print` button)
- **Browser Persistence:** Data is stored in `localStorage`, and login sessions persist across refreshes with `sessionStorage`.

## Calculation Rules

- **Attendance %:** `(Attended Classes / Total Classes) * 100`
- **Grades:** `A+` (90+), `A` (80–89), `B` (70–79), `C` (60–69), `D` (50–59), `F` (<50)
- **Performance Status:**
  - `Good Performance`: Marks `>= 75` and Attendance `>= 75`
  - `Needs Improvement`: Marks `>= 50` and Attendance `>= 75`
  - `At Risk`: Otherwise
- **Failed Students Filter:** Marks `< 35`

## Project Structure

```text
smart-student-management-system/
├── index.html      # Main application layout & dashboard sections
├── style.css       # Responsive design system, charts, badges & print styles
├── script.js       # Student logic, smart filters, charts, CSV/JSON & storage
├── server.js       # Optional zero-dependency Node.js server
├── package.json    # Node start script (npm start)
├── render.yaml     # Render deployment blueprint (Static Site)
├── .gitignore      # Git ignore rules
└── README.md       # Project documentation & deployment guide
```

## Deploy to Render (Free, Always-On Public Website)

### Step 1: Upload This Folder to GitHub
1. Sign in to [GitHub](https://github.com) and click **New repository**.
2. Name it `smart-student-management-system` (keep it **Public**) and click **Create repository**.
3. Upload **only the files inside** `smart-student-management-system/`:
   - You can either drag and drop them in GitHub via **Add file → Upload files**, **or** push with Git from inside this folder:
     ```bash
     git init
     git add .
     git commit -m "Initial Smart Student Management System"
     git branch -M main
     git remote add origin https://github.com/<your-username>/smart-student-management-system.git
     git push -u origin main
     ```

### Step 2: Deploy on Render (Static Site — Recommended)
A **Static Site** on Render is free, fast, and **never sleeps**, so evaluators never wait for a cold start.

1. Sign in to [Render](https://render.com) using your GitHub account.
2. Click **New + → Static Site**.
3. Connect and select your `smart-student-management-system` repository.
4. Enter these settings:
   - **Name:** `smart-student-management-system`
   - **Branch:** `main`
   - **Root Directory:** *(leave blank if files are at repo root)*
   - **Build Command:** *(leave blank)*
   - **Publish Directory:** `.`
5. Click **Create Static Site**.
6. Wait ~30 seconds. Render will give you a live public HTTPS link like:
   `https://smart-student-management-system.onrender.com`

*(Alternative — Blueprint: in Render click **New + → Blueprint**, select the repo, and Render will auto-read `render.yaml`.)*

*(Alternative — Web Service: if you ever prefer a Node.js server, choose **New + → Web Service**, leave Build Command blank, and set Start Command to `npm start`. It uses `server.js` with zero extra npm packages.)*

## Run Locally

### Option 1: VS Code Live Server
1. Open this folder in **VS Code**.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.

### Option 2: Node.js Server
```bash
npm start
```
Then open `http://localhost:3000` in your browser.
