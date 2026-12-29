"use strict";

// ========================================
// 1. DEFAULT DEMO DATA & STORAGE
// ========================================
const STORAGE_KEY = "smartStudents";
const SEED_FLAG_KEY = "smartStudentsSeeded";
const SESSION_KEY = "smartStudentSession";
const DEPARTMENTS = ["CSE", "ECE", "EEE", "AIML", "ME", "Civil"];

const DEFAULT_STUDENTS = [
  { id: "CSE001", name: "Aarav Sharma", course: "CSE", email: "aarav.sharma@college.edu", phone: "9876543210", marks: 94, totalClasses: 50, attendedClasses: 50 },
  { id: "CSE002", name: "Priya Nair", course: "CSE", email: "priya.nair@college.edu", phone: "9876543211", marks: 92, totalClasses: 50, attendedClasses: 35 },
  { id: "CSE003", name: "Rohan Verma", course: "CSE", email: "rohan.verma@college.edu", phone: "9876543212", marks: 68, totalClasses: 50, attendedClasses: 42 },
  { id: "ECE001", name: "Ananya Reddy", course: "ECE", email: "ananya.reddy@college.edu", phone: "9876543213", marks: 96, totalClasses: 50, attendedClasses: 48 },
  { id: "ECE002", name: "Vikram Patel", course: "ECE", email: "vikram.patel@college.edu", phone: "9876543214", marks: 54, totalClasses: 50, attendedClasses: 40 },
  { id: "ECE003", name: "Sneha Iyer", course: "ECE", email: "sneha.iyer@college.edu", phone: "9876543215", marks: 31, totalClasses: 50, attendedClasses: 30 },
  { id: "EEE001", name: "Karthik Rao", course: "EEE", email: "karthik.rao@college.edu", phone: "9876543216", marks: 85, totalClasses: 50, attendedClasses: 45 },
  { id: "EEE002", name: "Meera Joshi", course: "EEE", email: "meera.joshi@college.edu", phone: "9876543217", marks: 72, totalClasses: 50, attendedClasses: 33 },
  { id: "AIML001", name: "Diya Kulkarni", course: "AIML", email: "diya.kulkarni@college.edu", phone: "9876543218", marks: 95, totalClasses: 50, attendedClasses: 49 },
  { id: "AIML002", name: "Siddharth Menon", course: "AIML", email: "siddharth.menon@college.edu", phone: "9876543219", marks: 91, totalClasses: 50, attendedClasses: 34 },
  { id: "AIML003", name: "Kavya Desai", course: "AIML", email: "kavya.desai@college.edu", phone: "9876543220", marks: 82, totalClasses: 50, attendedClasses: 44 },
  { id: "ME001", name: "Arjun Singh", course: "ME", email: "arjun.singh@college.edu", phone: "9876543221", marks: 77, totalClasses: 50, attendedClasses: 43 },
  { id: "ME002", name: "Neha Gupta", course: "ME", email: "neha.gupta@college.edu", phone: "9876543222", marks: 29, totalClasses: 50, attendedClasses: 28 },
  { id: "CIV001", name: "Pranav Bhat", course: "Civil", email: "pranav.bhat@college.edu", phone: "9876543223", marks: 88, totalClasses: 50, attendedClasses: 46 },
  { id: "CIV002", name: "Ishita Roy", course: "Civil", email: "ishita.roy@college.edu", phone: "9876543224", marks: 62, totalClasses: 50, attendedClasses: 39 }
];

let students = [];
try {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    const parsed = JSON.parse(saved);
    students = Array.isArray(parsed) ? parsed : [];
  } else if (!localStorage.getItem(SEED_FLAG_KEY)) {
    students = DEFAULT_STUDENTS.map(function (s) {
      return Object.assign({}, s);
    });
    localStorage.setItem(SEED_FLAG_KEY, "1");
  }
} catch (error) {
  students = DEFAULT_STUDENTS.map(function (s) {
    return Object.assign({}, s);
  });
}

let selectedDepartment = "CSE";
let editingStudentId = null;
let currentViewMode = "all"; // "all" | "good" | "risk" | "top"

function saveStudents() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

// ========================================
// 2. TOAST NOTIFICATIONS & UTILITIES
// ========================================
function showToast(text, type) {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = "toast " + (type || "info");
  toast.textContent = text;
  container.appendChild(toast);

  setTimeout(function () {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "opacity 0.2s ease, transform 0.2s ease";
    setTimeout(function () {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 220);
  }, 3200);
}

function createBadge(text, className) {
  const span = document.createElement("span");
  span.className = "badge " + className;
  span.textContent = text;
  return span;
}

function getStatusBadgeClass(status) {
  if (status === "Good Performance") return "badge-good";
  if (status === "Needs Improvement") return "badge-needs";
  return "badge-risk";
}

function getGradeBadgeClass(grade) {
  if (grade === "A+" || grade === "A") return "badge-grade-top";
  if (grade === "B") return "badge-grade-mid";
  if (grade === "C" || grade === "D") return "badge-grade-warn";
  return "badge-grade-fail";
}

function setDateLabel() {
  const el = document.getElementById("currentDateLabel");
  if (!el) return;
  try {
    const formatted = new Date().toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric"
    });
    el.textContent = "Academic Administration Portal • " + formatted;
  } catch (error) {
    el.textContent = "Academic Administration Portal";
  }
}

// ========================================
// 3. LOGIN, SESSION & LOGOUT
// ========================================
function showDashboard() {
  document.getElementById("loginPage").hidden = true;
  document.getElementById("dashboard").hidden = false;
  setDateLabel();
  refreshAllSections();
}

function showLogin() {
  document.getElementById("dashboard").hidden = true;
  document.getElementById("loginPage").hidden = false;
  document.getElementById("loginForm").reset();
  document.getElementById("loginMessage").textContent = "";
}

document.getElementById("togglePasswordBtn").addEventListener("click", function () {
  const input = document.getElementById("password");
  const btn = document.getElementById("togglePasswordBtn");
  const isPassword = input.type === "password";
  input.type = isPassword ? "text" : "password";
  btn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
});

document.getElementById("fillDemoBtn").addEventListener("click", function () {
  document.getElementById("username").value = "admin";
  document.getElementById("password").value = "1234";
  document.getElementById("loginMessage").textContent = "";
  showToast("Demo credentials filled. Click Sign In.", "info");
});

document.getElementById("loginForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value;
  const message = document.getElementById("loginMessage");

  if (username === "admin" && password === "1234") {
    sessionStorage.setItem(SESSION_KEY, "admin");
    message.textContent = "";
    showDashboard();
    showToast("Welcome back, Admin!", "success");
  } else {
    message.textContent = "Invalid username or password. Try admin / 1234.";
  }
});

document.getElementById("logoutBtn").addEventListener("click", function () {
  sessionStorage.removeItem(SESSION_KEY);
  showLogin();
  showToast("Logged out successfully.", "info");
});

document.getElementById("resetDemoBtn").addEventListener("click", function () {
  if (!confirm("Load the 15 sample showcase students? This will replace current student records.")) {
    return;
  }
  students = DEFAULT_STUDENTS.map(function (s) {
    return Object.assign({}, s);
  });
  localStorage.setItem(SEED_FLAG_KEY, "1");
  refreshAllSections();
  showToast("15 sample showcase students loaded.", "success");
});

document.getElementById("printReportBtn").addEventListener("click", function () {
  window.print();
});

// ========================================
// 4. OPEN DASHBOARD SECTIONS
// ========================================
const sectionIds = [
  "reportSection",
  "addSection",
  "viewSection",
  "searchSection",
  "smartFilterSection",
  "departmentSection",
  "attendanceSection",
  "updateSection",
  "deleteSection"
];

const menuButtons = document.querySelectorAll("[data-section]");

function openSection(targetId) {
  sectionIds.forEach(function (id) {
    document.getElementById(id).hidden = id !== targetId;
  });

  menuButtons.forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.section === targetId);
  });
}

menuButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const targetId = button.dataset.section;
    openSection(targetId);

    if (targetId === "viewSection") {
      currentViewMode = "all";
      renderViewSection();
    } else if (targetId === "reportSection") {
      displayReport();
    } else if (targetId === "attendanceSection") {
      displayAttendance();
    } else if (targetId === "departmentSection") {
      renderDepartmentView(selectedDepartment || "CSE");
    }
  });
});

// ========================================
// 5. CALCULATE SMART STUDENT INFORMATION
// ========================================
function calculateStudent(student) {
  student.marks = Number(student.marks);
  student.totalClasses = Number(student.totalClasses);
  student.attendedClasses = Number(student.attendedClasses);

  student.attendance =
    student.totalClasses > 0
      ? (student.attendedClasses / student.totalClasses) * 100
      : 0;

  student.grade =
    student.marks >= 90
      ? "A+"
      : student.marks >= 80
        ? "A"
        : student.marks >= 70
          ? "B"
          : student.marks >= 60
            ? "C"
            : student.marks >= 50
              ? "D"
              : "F";

  if (student.marks >= 75 && student.attendance >= 75) {
    student.status = "Good Performance";
  } else if (student.marks >= 50 && student.attendance >= 75) {
    student.status = "Needs Improvement";
  } else {
    student.status = "At Risk";
  }

  return student;
}

function validAttendance(total, attended) {
  return (
    Number.isFinite(total) &&
    Number.isFinite(attended) &&
    total > 0 &&
    attended >= 0 &&
    attended <= total
  );
}

// ========================================
// 6. SHARED TABLE ROW RENDERER
// ========================================
function appendFormattedStudentRow(tableBody, student, options) {
  const opts = options || {};
  const row = document.createElement("tr");

  if (opts.rank !== undefined) {
    const rankCell = document.createElement("td");
    const rankStrong = document.createElement("strong");
    rankStrong.textContent = "#" + opts.rank;
    rankCell.appendChild(rankStrong);
    row.appendChild(rankCell);
  }

  const idCell = document.createElement("td");
  idCell.textContent = student.id;
  row.appendChild(idCell);

  const nameCell = document.createElement("td");
  const nameStrong = document.createElement("strong");
  nameStrong.textContent = student.name;
  nameCell.appendChild(nameStrong);
  row.appendChild(nameCell);

  if (opts.includeDepartment) {
    const deptCell = document.createElement("td");
    deptCell.appendChild(createBadge(student.course, "badge-branch"));
    row.appendChild(deptCell);
  }

  const marksCell = document.createElement("td");
  marksCell.textContent = student.marks + "%";
  row.appendChild(marksCell);

  const attCell = document.createElement("td");
  attCell.textContent = student.attendance.toFixed(2) + "%";
  row.appendChild(attCell);

  const gradeCell = document.createElement("td");
  gradeCell.appendChild(createBadge(student.grade, getGradeBadgeClass(student.grade)));
  row.appendChild(gradeCell);

  const statusCell = document.createElement("td");
  statusCell.appendChild(createBadge(student.status, getStatusBadgeClass(student.status)));
  row.appendChild(statusCell);

  if (opts.includeActions) {
    const actCell = document.createElement("td");
    actCell.className = "no-print";
    const wrap = document.createElement("div");
    wrap.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-soft btn-xs";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", function () {
      openUpdateForStudent(student.id);
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger btn-xs";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", function () {
      deleteStudentById(student.id);
    });

    wrap.appendChild(editBtn);
    wrap.appendChild(delBtn);
    actCell.appendChild(wrap);
    row.appendChild(actCell);
  }

  tableBody.appendChild(row);
}

// ========================================
// 7. ADD STUDENT
// ========================================
document.getElementById("studentForm").addEventListener("submit", function (event) {
  event.preventDefault();

  const student = {
    id: document.getElementById("studentId").value.trim(),
    name: document.getElementById("studentName").value.trim(),
    course: document.getElementById("Course").value.trim(),
    email: document.getElementById("email").value.trim(),
    phone: document.getElementById("phone").value.trim(),
    marks: Number(document.getElementById("marks").value),
    totalClasses: Number(document.getElementById("totalClasses").value),
    attendedClasses: Number(document.getElementById("attendedClasses").value)
  };

  if (!student.id || !student.name) {
    showToast("Please enter the student ID and name.", "error");
    return;
  }

  if (!student.course) {
    showToast("Please select a department.", "error");
    return;
  }

  if (!Number.isFinite(student.marks) || student.marks < 0 || student.marks > 100) {
    showToast("Marks must be between 0 and 100.", "error");
    return;
  }

  if (!validAttendance(student.totalClasses, student.attendedClasses)) {
    showToast("Attended classes must be between 0 and total classes.", "error");
    return;
  }

  const duplicate = students.some(function (existing) {
    return existing.id.toLowerCase() === student.id.toLowerCase();
  });

  if (duplicate) {
    showToast("Student ID '" + student.id + "' already exists.", "error");
    return;
  }

  calculateStudent(student);
  students.push(student);

  document.getElementById("studentForm").reset();
  const formMessage = document.getElementById("formMessage");
  formMessage.textContent = "Student " + student.name + " (" + student.id + ") added successfully!";
  formMessage.style.color = "#059669";

  refreshAllSections();
  showToast("Added " + student.name + " (" + student.id + ").", "success");
});

// ========================================
// 8. VIEW STUDENTS (WITH MODES, SEARCH & SORT)
// ========================================
function renderViewSection() {
  const table = document.getElementById("studentsTable");
  const emptyMessage = document.getElementById("emptyMessage");
  const heading = document.querySelector("#viewSection h2");
  const subtitle = document.getElementById("viewSectionSubtitle");
  const headerRow = document.querySelector("#viewSection thead tr");
  const searchQuery = document.getElementById("quickTableSearch").value.trim().toLowerCase();
  const sortMode = document.getElementById("viewSortSelect").value;

  const isTopMode = currentViewMode === "top";
  if (isTopMode) {
    headerRow.innerHTML =
      "<th>Rank</th><th>Student ID</th><th>Name</th><th>Branch</th><th>Marks</th><th>Attendance</th><th>Grade</th><th>Status</th><th class='no-print'>Actions</th>";
  } else {
    headerRow.innerHTML =
      "<th>ID</th><th>Name</th><th>Branch</th><th>Marks</th><th>Attendance</th><th>Grade</th><th>Status</th><th class='no-print'>Actions</th>";
  }

  let list = students.slice();
  let emptyText = "No students added yet.";

  if (currentViewMode === "good") {
    heading.textContent = "Good-Performing Students";
    subtitle.textContent = "Students with both marks and attendance at 75% or above.";
    list = list.filter(function (s) { return s.status === "Good Performance"; });
    emptyText = "No good-performing students found yet.";
  } else if (currentViewMode === "risk") {
    heading.textContent = "Students At Risk";
    subtitle.textContent = "Students requiring attention (marks < 50% or attendance < 75%).";
    list = list.filter(function (s) { return s.status === "At Risk"; });
    emptyText = "No students at risk found.";
  } else if (currentViewMode === "top") {
    heading.textContent = "Top Performers Leaderboard";
    subtitle.textContent = "Ranked students scoring 90% and above.";
    list = list
      .filter(function (s) { return s.marks >= 90; })
      .sort(function (a, b) { return b.marks - a.marks || b.attendance - a.attendance; });
    emptyText = "No top-performing students found yet.";
  } else {
    heading.textContent = "All Students";
    subtitle.textContent = "Browse, sort, search, edit, or delete student records.";
  }

  if (searchQuery) {
    list = list.filter(function (s) {
      return (
        s.id.toLowerCase().includes(searchQuery) ||
        s.name.toLowerCase().includes(searchQuery) ||
        s.course.toLowerCase().includes(searchQuery)
      );
    });
    emptyText = "No matching students found for '" + searchQuery + "'.";
  }

  if (sortMode === "marks-desc") {
    list.sort(function (a, b) { return b.marks - a.marks; });
  } else if (sortMode === "marks-asc") {
    list.sort(function (a, b) { return a.marks - b.marks; });
  } else if (sortMode === "attendance-desc") {
    list.sort(function (a, b) { return b.attendance - a.attendance; });
  } else if (sortMode === "attendance-asc") {
    list.sort(function (a, b) { return a.attendance - b.attendance; });
  } else if (sortMode === "name-asc") {
    list.sort(function (a, b) { return a.name.localeCompare(b.name); });
  }

  table.innerHTML = "";

  if (list.length === 0) {
    emptyMessage.textContent = emptyText;
    emptyMessage.hidden = false;
    return;
  }

  emptyMessage.hidden = true;
  list.forEach(function (student, index) {
    appendFormattedStudentRow(table, student, {
      rank: isTopMode ? index + 1 : undefined,
      includeDepartment: true,
      includeActions: true
    });
  });
}

document.getElementById("quickTableSearch").addEventListener("input", renderViewSection);
document.getElementById("viewSortSelect").addEventListener("change", renderViewSection);

// ========================================
// 9. SEARCH STUDENT
// ========================================
function runProfileSearch() {
  const query = document.getElementById("searchInput").value.trim().toLowerCase();
  const result = document.getElementById("searchResult");

  result.innerHTML = "";

  if (!query) {
    result.textContent = "Please enter a student ID or name.";
    return;
  }

  const found = students.filter(function (student) {
    return (
      student.id.toLowerCase() === query ||
      student.id.toLowerCase().includes(query) ||
      student.name.toLowerCase().includes(query)
    );
  });

  if (found.length === 0) {
    result.textContent = "No matching student found.";
    return;
  }

  found.forEach(function (student) {
    const card = document.createElement("div");
    card.className = "result-card";

    const head = document.createElement("div");
    head.className = "result-card-head";
    const title = document.createElement("h3");
    title.textContent = student.name;
    head.appendChild(title);
    head.appendChild(createBadge(student.status, getStatusBadgeClass(student.status)));
    card.appendChild(head);

    const details = [
      ["Student ID", student.id],
      ["Department", student.course],
      ["Email", student.email],
      ["Phone", student.phone],
      ["Marks", student.marks + "%"],
      ["Attendance", student.attendance.toFixed(2) + "% (" + student.attendedClasses + "/" + student.totalClasses + ")"],
      ["Grade", student.grade]
    ];

    details.forEach(function (detail) {
      const p = document.createElement("p");
      const label = document.createElement("strong");
      label.textContent = detail[0];
      const val = document.createElement("span");
      val.textContent = detail[1];
      p.appendChild(label);
      p.appendChild(val);
      card.appendChild(p);
    });

    const actions = document.createElement("div");
    actions.className = "result-card-actions";
    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn btn-soft btn-xs";
    editBtn.textContent = "Edit Record";
    editBtn.addEventListener("click", function () {
      openUpdateForStudent(student.id);
    });
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger btn-xs";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", function () {
      deleteStudentById(student.id);
      runProfileSearch();
    });
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    card.appendChild(actions);

    result.appendChild(card);
  });
}

document.getElementById("searchBtn").addEventListener("click", runProfileSearch);
document.getElementById("searchInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    runProfileSearch();
  }
});

// ========================================
// 10. UPDATE STUDENT
// ========================================
function loadStudentIntoUpdateForm(idRaw) {
  const id = idRaw.trim().toLowerCase();
  const student = students.find(function (item) {
    return item.id.toLowerCase() === id;
  });

  const form = document.getElementById("updateForm");
  const message = document.getElementById("updateMessage");

  if (!student) {
    editingStudentId = null;
    form.hidden = true;
    message.textContent = "Student not found.";
    message.style.color = "#e11d48";
    return false;
  }

  editingStudentId = student.id;

  const courseSelect = document.getElementById("updateCourse");
  const hasOption = Array.from(courseSelect.options).some(function (opt) {
    return opt.value === student.course;
  });
  if (!hasOption && student.course) {
    const customOption = document.createElement("option");
    customOption.value = student.course;
    customOption.textContent = student.course;
    courseSelect.appendChild(customOption);
  }

  document.getElementById("updateId").value = student.id;
  document.getElementById("updateName").value = student.name;
  courseSelect.value = student.course;
  document.getElementById("updateEmail").value = student.email;
  document.getElementById("updatePhone").value = student.phone;
  document.getElementById("updateMarks").value = student.marks;
  document.getElementById("updateTotalClasses").value = student.totalClasses;
  document.getElementById("updateAttendedClasses").value = student.attendedClasses;

  form.hidden = false;
  message.textContent = "Student found. Edit the details below and click Save Changes.";
  message.style.color = "#059669";
  return true;
}

function openUpdateForStudent(studentId) {
  openSection("updateSection");
  loadStudentIntoUpdateForm(studentId);
  document.getElementById("updateSection").scrollIntoView({ behavior: "smooth" });
}

document.getElementById("loadUpdateBtn").addEventListener("click", function () {
  loadStudentIntoUpdateForm(document.getElementById("updateId").value);
});

document.getElementById("updateId").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    loadStudentIntoUpdateForm(document.getElementById("updateId").value);
  }
});

document.getElementById("updateForm").addEventListener("submit", function (event) {
  event.preventDefault();

  if (editingStudentId === null) return;

  const student = students.find(function (item) {
    return item.id === editingStudentId;
  });

  if (!student) {
    showToast("Student not found.", "error");
    return;
  }

  const marks = Number(document.getElementById("updateMarks").value);
  const totalClasses = Number(document.getElementById("updateTotalClasses").value);
  const attendedClasses = Number(document.getElementById("updateAttendedClasses").value);

  if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
    showToast("Marks must be between 0 and 100.", "error");
    return;
  }

  if (!validAttendance(totalClasses, attendedClasses)) {
    showToast("Attended classes must be between 0 and total classes.", "error");
    return;
  }

  student.name = document.getElementById("updateName").value.trim();
  student.course = document.getElementById("updateCourse").value.trim();
  student.email = document.getElementById("updateEmail").value.trim();
  student.phone = document.getElementById("updatePhone").value.trim();
  student.marks = marks;
  student.totalClasses = totalClasses;
  student.attendedClasses = attendedClasses;

  calculateStudent(student);

  const updateMessage = document.getElementById("updateMessage");
  updateMessage.textContent = "Updated " + student.name + " (" + student.id + ") successfully.";
  updateMessage.style.color = "#059669";

  document.getElementById("updateForm").hidden = true;
  document.getElementById("updateId").value = "";
  editingStudentId = null;

  refreshAllSections();
  showToast("Student details updated.", "success");
});

// ========================================
// 11. DELETE STUDENT
// ========================================
function deleteStudentById(idRaw) {
  const id = String(idRaw || "").trim().toLowerCase();
  const message = document.getElementById("deleteMessage");

  if (!id) {
    message.textContent = "Please enter a Student ID.";
    message.style.color = "#e11d48";
    return false;
  }

  const index = students.findIndex(function (student) {
    return student.id.toLowerCase() === id;
  });

  if (index === -1) {
    message.textContent = "Student not found.";
    message.style.color = "#e11d48";
    return false;
  }

  const target = students[index];
  if (!confirm("Delete student " + target.name + " (" + target.id + ")?")) {
    return false;
  }

  students.splice(index, 1);
  document.getElementById("deleteId").value = "";
  message.textContent = "Deleted " + target.name + " (" + target.id + ") successfully.";
  message.style.color = "#059669";

  refreshAllSections();
  showToast("Deleted " + target.name + ".", "info");
  return true;
}

document.getElementById("deleteBtn").addEventListener("click", function () {
  deleteStudentById(document.getElementById("deleteId").value);
});

document.getElementById("deleteId").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    deleteStudentById(document.getElementById("deleteId").value);
  }
});

// ========================================
// 12. OVERVIEW ANALYTICS, CHARTS & REPORTS
// ========================================
function renderCharts() {
  // Department bar chart
  const deptContainer = document.getElementById("departmentBarChart");
  deptContainer.innerHTML = "";
  const deptCounts = DEPARTMENTS.map(function (dept) {
    const list = getDepartmentStudents(dept);
    const avgMarks =
      list.length > 0
        ? list.reduce(function (sum, s) { return sum + s.marks; }, 0) / list.length
        : 0;
    return { dept: dept, count: list.length, avgMarks: avgMarks };
  });
  const maxDeptCount = Math.max(
    1,
    Math.max.apply(null, deptCounts.map(function (d) { return d.count; }))
  );

  deptCounts.forEach(function (item) {
    const row = document.createElement("div");
    row.className = "bar-row";

    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = item.dept;

    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = (item.count / maxDeptCount) * 100 + "%";
    track.appendChild(fill);

    const meta = document.createElement("span");
    meta.className = "bar-meta";
    meta.textContent = item.count + " • " + item.avgMarks.toFixed(0) + "% avg";

    row.appendChild(label);
    row.appendChild(track);
    row.appendChild(meta);
    deptContainer.appendChild(row);
  });

  // Status breakdown chart
  const statusContainer = document.getElementById("statusChart");
  statusContainer.innerHTML = "";
  const total = students.length;
  const good = students.filter(function (s) { return s.status === "Good Performance"; }).length;
  const needs = students.filter(function (s) { return s.status === "Needs Improvement"; }).length;
  const risk = students.filter(function (s) { return s.status === "At Risk"; }).length;

  const stacked = document.createElement("div");
  stacked.className = "status-stacked";

  [
    { cls: "good", val: good },
    { cls: "needs", val: needs },
    { cls: "risk", val: risk }
  ].forEach(function (seg) {
    const el = document.createElement("div");
    el.className = "status-seg " + seg.cls;
    el.style.width = (total > 0 ? (seg.val / total) * 100 : 0) + "%";
    stacked.appendChild(el);
  });
  statusContainer.appendChild(stacked);

  const legend = document.createElement("div");
  legend.className = "status-legend";
  [
    { cls: "good", label: "Good Performance", val: good },
    { cls: "needs", label: "Needs Improvement", val: needs },
    { cls: "risk", label: "At Risk", val: risk }
  ].forEach(function (entry) {
    const item = document.createElement("div");
    item.className = "legend-item";

    const left = document.createElement("div");
    left.className = "legend-left";
    const sw = document.createElement("span");
    sw.className = "legend-swatch " + entry.cls;
    const text = document.createElement("span");
    text.textContent = entry.label;
    left.appendChild(sw);
    left.appendChild(text);

    const right = document.createElement("strong");
    const pct = total > 0 ? ((entry.val / total) * 100).toFixed(0) : 0;
    right.textContent = entry.val + " (" + pct + "%)";

    item.appendChild(left);
    item.appendChild(right);
    legend.appendChild(item);
  });
  statusContainer.appendChild(legend);

  // Grade distribution chart
  const gradeContainer = document.getElementById("gradeBarChart");
  gradeContainer.innerHTML = "";
  const grades = [
    { key: "A+", cls: "grade-aplus" },
    { key: "A", cls: "grade-a" },
    { key: "B", cls: "grade-b" },
    { key: "C", cls: "grade-c" },
    { key: "D", cls: "grade-d" },
    { key: "F", cls: "grade-f" }
  ];
  const gradeCounts = grades.map(function (g) {
    return students.filter(function (s) { return s.grade === g.key; }).length;
  });
  const maxGradeCount = Math.max(1, Math.max.apply(null, gradeCounts));

  grades.forEach(function (g, idx) {
    const count = gradeCounts[idx];
    const col = document.createElement("div");
    col.className = "grade-col";

    const countEl = document.createElement("span");
    countEl.className = "grade-count";
    countEl.textContent = count;

    const wrap = document.createElement("div");
    wrap.className = "grade-bar-wrap";
    const fill = document.createElement("div");
    fill.className = "grade-bar-fill " + g.cls;
    fill.style.height = (count / maxGradeCount) * 100 + "%";
    wrap.appendChild(fill);

    const name = document.createElement("span");
    name.className = "grade-name";
    name.textContent = g.key;

    col.appendChild(countEl);
    col.appendChild(wrap);
    col.appendChild(name);
    gradeContainer.appendChild(col);
  });
}

function displayReport() {
  const total = students.length;
  const good = students.filter(function (s) { return s.status === "Good Performance"; }).length;
  const needsImprovement = students.filter(function (s) { return s.status === "Needs Improvement"; }).length;
  const atRisk = students.filter(function (s) { return s.status === "At Risk"; }).length;
  const failed = students.filter(function (s) { return s.marks < 35; }).length;

  const avgMarks =
    total > 0
      ? students.reduce(function (sum, s) { return sum + s.marks; }, 0) / total
      : 0;
  const avgAtt =
    total > 0
      ? students.reduce(function (sum, s) { return sum + s.attendance; }, 0) / total
      : 0;

  document.getElementById("reportSummary").textContent =
    "Total students: " + total +
    " | Good performance: " + good +
    " | Needs improvement: " + needsImprovement +
    " | At risk: " + atRisk;

  document.getElementById("overallAvgMarks").textContent = avgMarks.toFixed(1) + "%";
  document.getElementById("overallAvgAttendance").textContent = avgAtt.toFixed(1) + "%";
  document.getElementById("overallNeedsImprovement").textContent = needsImprovement;
  document.getElementById("overallFailedCount").textContent = failed;

  renderCharts();
}

// ========================================
// 13. CSV & JSON EXPORT / IMPORT
// ========================================
function escapeCSV(value) {
  return '"' + String(value).replace(/"/g, '""') + '"';
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function downloadCSV(filename, headers, rows) {
  const csv = [headers, ...rows]
    .map(function (row) {
      return row.map(escapeCSV).join(",");
    })
    .join("\r\n");

  downloadFile(filename, "\uFEFF" + csv, "text/csv;charset=utf-8;");
}

document.getElementById("downloadReportBtn").addEventListener("click", function () {
  if (students.length === 0) {
    showToast("No student data available to download.", "error");
    return;
  }

  const headers = [
    "Student ID",
    "Name",
    "Branch",
    "Email",
    "Phone",
    "Marks",
    "Total Classes",
    "Attended Classes",
    "Attendance",
    "Grade",
    "Performance"
  ];

  const rows = students.map(function (student) {
    return [
      student.id,
      student.name,
      student.course,
      student.email,
      student.phone,
      student.marks,
      student.totalClasses,
      student.attendedClasses,
      student.attendance.toFixed(2) + "%",
      student.grade,
      student.status
    ];
  });

  downloadCSV("student_report.csv", headers, rows);
  showToast("Downloaded student_report.csv", "success");
});

document.getElementById("exportJsonBtn").addEventListener("click", function () {
  if (students.length === 0) {
    showToast("No student data available to back up.", "error");
    return;
  }
  downloadFile(
    "students_backup.json",
    JSON.stringify(students, null, 2),
    "application/json;charset=utf-8;"
  );
  showToast("Backup downloaded as students_backup.json", "success");
});

document.getElementById("importJsonInput").addEventListener("change", function (event) {
  const file = event.target.files && event.target.files[0];
  event.target.value = "";
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function () {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!Array.isArray(parsed)) {
        throw new Error("Expected an array of students.");
      }
      const valid = parsed.filter(function (s) {
        return (
          s &&
          typeof s.id === "string" &&
          typeof s.name === "string" &&
          Number.isFinite(Number(s.marks)) &&
          validAttendance(Number(s.totalClasses), Number(s.attendedClasses))
        );
      });
      if (valid.length === 0) {
        throw new Error("No valid student records found.");
      }
      students = valid.map(function (s) {
        return calculateStudent({
          id: s.id.trim(),
          name: s.name.trim(),
          course: String(s.course || "CSE").trim(),
          email: String(s.email || "").trim(),
          phone: String(s.phone || "").trim(),
          marks: Number(s.marks),
          totalClasses: Number(s.totalClasses),
          attendedClasses: Number(s.attendedClasses)
        });
      });
      localStorage.setItem(SEED_FLAG_KEY, "1");
      refreshAllSections();
      showToast("Imported " + students.length + " student record(s).", "success");
    } catch (error) {
      showToast("Invalid JSON backup file.", "error");
    }
  };
  reader.readAsText(file);
});

// ========================================
// 14. ATTENDANCE MANAGEMENT
// ========================================
function displayAttendance() {
  const table = document.getElementById("attendanceTable");
  table.innerHTML = "";

  students.forEach(function (student) {
    const row = document.createElement("tr");
    const isShortage = student.attendance < 75;

    const idCell = document.createElement("td");
    idCell.textContent = student.id;
    row.appendChild(idCell);

    const nameCell = document.createElement("td");
    const nameStrong = document.createElement("strong");
    nameStrong.textContent = student.name;
    nameCell.appendChild(nameStrong);
    row.appendChild(nameCell);

    const totalCell = document.createElement("td");
    totalCell.textContent = student.totalClasses;
    row.appendChild(totalCell);

    const attCountCell = document.createElement("td");
    attCountCell.textContent = student.attendedClasses;
    row.appendChild(attCountCell);

    const pctCell = document.createElement("td");
    const attWrap = document.createElement("div");
    attWrap.className = "att-cell";
    const pctText = document.createElement("span");
    pctText.textContent = student.attendance.toFixed(2) + "%";
    const bar = document.createElement("div");
    bar.className = "att-bar";
    const fill = document.createElement("div");
    fill.className = "att-fill " + (isShortage ? "low" : "ok");
    fill.style.width = Math.min(100, Math.max(0, student.attendance)) + "%";
    bar.appendChild(fill);
    attWrap.appendChild(pctText);
    attWrap.appendChild(bar);
    pctCell.appendChild(attWrap);
    row.appendChild(pctCell);

    const alertCell = document.createElement("td");
    alertCell.appendChild(
      createBadge(
        isShortage ? "Attendance Shortage" : "Sufficient Attendance",
        isShortage ? "badge-risk" : "badge-good"
      )
    );
    row.appendChild(alertCell);

    table.appendChild(row);
  });
}

// ========================================
// 15. REFRESH DASHBOARD & KPI CARD CLICKS
// ========================================
function refreshAllSections() {
  students.forEach(calculateStudent);
  saveStudents();

  document.getElementById("totalStudents").textContent = students.length;
  document.getElementById("goodStudents").textContent = students.filter(function (s) {
    return s.status === "Good Performance";
  }).length;
  document.getElementById("riskStudents").textContent = students.filter(function (s) {
    return s.status === "At Risk";
  }).length;
  document.getElementById("topPerformersCount").textContent = students.filter(function (s) {
    return s.marks >= 90;
  }).length;

  renderViewSection();
  displayReport();
  displayAttendance();
  if (selectedDepartment) {
    renderDepartmentView(selectedDepartment);
  }
}

document.getElementById("totalStudentsCard").addEventListener("click", function () {
  currentViewMode = "all";
  openSection("viewSection");
  renderViewSection();
  document.getElementById("viewSection").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("goodStudentsCard").addEventListener("click", function () {
  currentViewMode = "good";
  openSection("viewSection");
  renderViewSection();
  document.getElementById("viewSection").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("topPerformersCard").addEventListener("click", function () {
  currentViewMode = "top";
  openSection("viewSection");
  renderViewSection();
  document.getElementById("viewSection").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("riskStudentsCard").addEventListener("click", function () {
  currentViewMode = "risk";
  openSection("viewSection");
  renderViewSection();
  document.getElementById("viewSection").scrollIntoView({ behavior: "smooth" });
});

// ========================================
// 16. SMART STUDENT FILTER
// ========================================
function runSmartFilterQuery(query, sourceStudents) {
  const marksMatch = query.match(/marks\s+(above|below|more|less)\s+(\d+(?:\.\d+)?)\s*%?/);
  const attendanceMatch = query.match(/attendance\s+(above|below|more|less)\s+(\d+(?:\.\d+)?)\s*%?/);

  if (query.includes("failed")) {
    return {
      results: sourceStudents.filter(function (s) { return s.marks < 35; })
    };
  }

  if (query.includes("at risk")) {
    return {
      results: sourceStudents.filter(function (s) { return s.status === "At Risk"; })
    };
  }

  if (query.includes("all")) {
    return { results: sourceStudents };
  }

  if (query.includes("marks") || query.includes("attendance")) {
    if (query.includes("marks") && !marksMatch) {
      return { error: "Enter marks above or below a number (e.g. marks above 90)." };
    }
    if (query.includes("attendance") && !attendanceMatch) {
      return { error: "Enter attendance above or below a number (e.g. attendance below 75)." };
    }
    if (marksMatch && Number(marksMatch[2]) > 100) {
      return { error: "Marks must be between 0 and 100." };
    }
    if (attendanceMatch && Number(attendanceMatch[2]) > 100) {
      return { error: "Attendance must be between 0 and 100." };
    }

    const filtered = sourceStudents.filter(function (student) {
      let marksCondition = true;
      let attendanceCondition = true;

      if (marksMatch) {
        const operator = marksMatch[1];
        const number = Number(marksMatch[2]);
        marksCondition =
          operator === "above" || operator === "more"
            ? student.marks >= number
            : student.marks < number;
      }

      if (attendanceMatch) {
        const operator = attendanceMatch[1];
        const number = Number(attendanceMatch[2]);
        attendanceCondition =
          operator === "above" || operator === "more"
            ? student.attendance > number
            : student.attendance < number;
      }

      return marksCondition && attendanceCondition;
    });

    return { results: filtered };
  }

  return { error: "Command not recognised. Try 'marks above 90' or 'at risk students'." };
}

function executeSmartFilter() {
  const query = document.getElementById("smartFilterInput").value.trim().toLowerCase();
  const table = document.getElementById("smartFilterTable");
  const message = document.getElementById("smartFilterMessage");

  table.innerHTML = "";
  message.textContent = "";

  if (!query) {
    message.textContent = "Please enter a search command.";
    message.style.color = "#e11d48";
    return;
  }

  const outcome = runSmartFilterQuery(query, students);
  if (outcome.error) {
    message.textContent = outcome.error;
    message.style.color = "#e11d48";
    return;
  }

  if (outcome.results.length === 0) {
    message.textContent = "No matching students found.";
    message.style.color = "#64748b";
    return;
  }

  outcome.results.forEach(function (student) {
    appendFormattedStudentRow(table, student, {
      includeDepartment: false,
      includeActions: false
    });
  });

  message.textContent = outcome.results.length + " matching student(s) found.";
  message.style.color = "#059669";
}

document.getElementById("smartFilterBtn").addEventListener("click", executeSmartFilter);
document.getElementById("smartFilterInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    executeSmartFilter();
  }
});

document.querySelectorAll(".filter-command").forEach(function (command) {
  command.addEventListener("click", function () {
    document.getElementById("smartFilterInput").value = command.textContent.trim();
    executeSmartFilter();
  });
});

document.getElementById("clearFilterBtn").addEventListener("click", function () {
  document.getElementById("smartFilterInput").value = "";
  document.getElementById("smartFilterTable").innerHTML = "";
  document.getElementById("smartFilterMessage").textContent = "";
});

document.getElementById("exportFilterBtn").addEventListener("click", function () {
  const rows = document.querySelectorAll("#smartFilterTable tr");
  if (rows.length === 0) {
    showToast("No filtered students to export. Run a search first.", "error");
    return;
  }
  const headers = ["Student ID", "Name", "Marks", "Attendance", "Grade", "Status"];
  const rowData = Array.from(rows).map(function (row) {
    return Array.from(row.querySelectorAll("td")).map(function (cell) {
      return cell.textContent.trim();
    });
  });
  downloadCSV("Filtered_Students.csv", headers, rowData);
  showToast("Exported Filtered_Students.csv", "success");
});

// ========================================
// 17. DEPARTMENT-WISE MANAGEMENT
// ========================================
function getDepartmentStudents(department) {
  return students.filter(function (student) {
    return String(student.course).trim().toLowerCase() === department.toLowerCase();
  });
}

function renderDepartmentView(department) {
  selectedDepartment = department;

  document.querySelectorAll(".department-btn").forEach(function (btn) {
    btn.classList.toggle("active", btn.dataset.department === department);
  });

  const departmentStudents = getDepartmentStudents(department);
  const total = departmentStudents.length;
  const toppers = departmentStudents.filter(function (s) { return s.marks >= 90; }).length;
  const failed = departmentStudents.filter(function (s) { return s.marks < 35; }).length;
  const averageMarks =
    total > 0
      ? departmentStudents.reduce(function (sum, s) { return sum + s.marks; }, 0) / total
      : 0;
  const averageAttendance =
    total > 0
      ? departmentStudents.reduce(function (sum, s) { return sum + s.attendance; }, 0) / total
      : 0;

  document.getElementById("deptTotalStudents").textContent = total;
  document.getElementById("deptTopPerformers").textContent = toppers;
  document.getElementById("deptFailedStudents").textContent = failed;
  document.getElementById("deptAverageMarks").textContent = averageMarks.toFixed(1) + "%";
  document.getElementById("deptAverageAttendance").textContent = averageAttendance.toFixed(1) + "%";

  document.getElementById("departmentDetails").hidden = false;
  document.getElementById("departmentTitle").textContent = department + " Department Students";
  document.getElementById("departmentStudentCount").textContent =
    departmentStudents.length + " student(s) found.";

  const table = document.getElementById("departmentStudentTable");
  table.innerHTML = "";
  departmentStudents.forEach(function (student) {
    appendFormattedStudentRow(table, student, {
      includeDepartment: true,
      includeActions: false
    });
  });
}

document.querySelectorAll(".department-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    document.getElementById("departmentFilterMessage").textContent = "";
    renderDepartmentView(button.dataset.department);
  });
});

function executeDepartmentFilter() {
  const query = document.getElementById("departmentFilterInput").value.trim().toLowerCase();
  const message = document.getElementById("departmentFilterMessage");
  const table = document.getElementById("departmentStudentTable");
  const count = document.getElementById("departmentStudentCount");

  message.textContent = "";

  if (!selectedDepartment) {
    message.textContent = "Please select a department first.";
    message.style.color = "#e11d48";
    return;
  }

  if (!query) {
    message.textContent = "Please enter a search command.";
    message.style.color = "#e11d48";
    return;
  }

  const departmentStudents = getDepartmentStudents(selectedDepartment);
  const outcome = runSmartFilterQuery(query, departmentStudents);

  if (outcome.error) {
    message.textContent = outcome.error;
    message.style.color = "#e11d48";
    return;
  }

  table.innerHTML = "";

  if (outcome.results.length === 0) {
    count.textContent = "0 student(s) found.";
    message.textContent = "No matching students found in " + selectedDepartment + " department.";
    message.style.color = "#64748b";
    return;
  }

  outcome.results.forEach(function (student) {
    appendFormattedStudentRow(table, student, {
      includeDepartment: true,
      includeActions: false
    });
  });

  count.textContent = outcome.results.length + " student(s) found.";
  message.textContent =
    outcome.results.length + " matching student(s) found in " + selectedDepartment + ".";
  message.style.color = "#059669";
}

document.getElementById("departmentFilterBtn").addEventListener("click", executeDepartmentFilter);
document.getElementById("departmentFilterInput").addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    executeDepartmentFilter();
  }
});

document.getElementById("departmentClearBtn").addEventListener("click", function () {
  document.getElementById("departmentFilterInput").value = "";
  document.getElementById("departmentFilterMessage").textContent = "";
  if (selectedDepartment) {
    renderDepartmentView(selectedDepartment);
  }
});

document.querySelectorAll(".analytics-card").forEach(function (card) {
  card.addEventListener("click", function () {
    if (!selectedDepartment) return;

    const departmentStudents = getDepartmentStudents(selectedDepartment);
    const type = card.dataset.analytics;
    let results = [];
    let label = "";

    if (type === "total") {
      results = departmentStudents;
      label = "All students";
    } else if (type === "top") {
      results = departmentStudents.filter(function (s) { return s.marks >= 90; });
      label = "Top performers";
    } else if (type === "failed") {
      results = departmentStudents.filter(function (s) { return s.marks < 35; });
      label = "Failed students";
    } else if (type === "marks") {
      results = departmentStudents.slice().sort(function (a, b) { return b.marks - a.marks; });
      label = "Students ranked by marks";
    } else if (type === "attendance") {
      results = departmentStudents.slice().sort(function (a, b) { return b.attendance - a.attendance; });
      label = "Students ranked by attendance";
    }

    const table = document.getElementById("departmentStudentTable");
    table.innerHTML = "";
    results.forEach(function (student) {
      appendFormattedStudentRow(table, student, {
        includeDepartment: true,
        includeActions: false
      });
    });

    document.getElementById("departmentStudentCount").textContent =
      results.length + " student(s) found.";
    const filterMsg = document.getElementById("departmentFilterMessage");
    filterMsg.textContent = label + " in " + selectedDepartment + " department.";
    filterMsg.style.color = "#4f46e5";
  });
});

document.querySelectorAll(".department-filter-command").forEach(function (command) {
  command.addEventListener("click", function () {
    document.getElementById("departmentFilterInput").value = command.textContent.trim();
    executeDepartmentFilter();
  });
});

document.getElementById("departmentExportBtn").addEventListener("click", function () {
  if (!selectedDepartment) {
    showToast("Please select a department first.", "error");
    return;
  }

  const tableRows = document.querySelectorAll("#departmentStudentTable tr");
  if (tableRows.length === 0) {
    showToast("No students to export in this department.", "error");
    return;
  }

  const headers = ["Student ID", "Name", "Department", "Marks", "Attendance", "Grade", "Status"];
  const rowData = Array.from(tableRows).map(function (row) {
    return Array.from(row.querySelectorAll("td")).map(function (cell) {
      return cell.textContent.trim();
    });
  });

  downloadCSV(selectedDepartment + "_Filtered_Students.csv", headers, rowData);
  showToast("Exported " + selectedDepartment + "_Filtered_Students.csv", "success");
});

// ========================================
// 18. INITIALIZE ON PAGE LOAD
// ========================================
if (sessionStorage.getItem(SESSION_KEY) === "admin") {
  showDashboard();
} else {
  refreshAllSections();
}
