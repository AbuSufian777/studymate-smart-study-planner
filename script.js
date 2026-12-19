// StudyMate — Smart Study Planner
// Task management + Pomodoro timer + dark mode, saved in localStorage.

const TASKS_KEY = "studymate_tasks";
const THEME_KEY = "studymate_theme";

let tasks = loadTasks();
let currentFilter = "all";  function escapeHtml(text) {   const div = document.createElement("div");   div.textContent = text;   return div.innerHTML; }

// ---------- Storage ----------

function loadTasks() {
  const saved = localStorage.getItem(TASKS_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  // First visit: seed a few sample tasks with upcoming deadlines.
  const sampleTasks = [
    {
      id: Date.now() + 1,
      title: "Revise Discrete Mathematics — Counting",
      subject: "Discrete Mathematics",
      priority: "High",
      deadline: dateAfterDays(2),
      completed: false,
    },
    {
      id: Date.now() + 2,
      title: "Practice C functions",
      subject: "SPL",
      priority: "Medium",
      deadline: dateAfterDays(4),
      completed: false,
    },
    {
      id: Date.now() + 3,
      title: "Learn Python basics",
      subject: "Programming",
      priority: "Low",
      deadline: dateAfterDays(7),
      completed: false,
    },
  ];
  localStorage.setItem(TASKS_KEY, JSON.stringify(sampleTasks));
  return sampleTasks;
}

function saveTasks() {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

function dateAfterDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

// ---------- Tasks ----------

function addTask(event) {
  event.preventDefault();

  const title = document.getElementById("taskTitle").value.trim();
  const subject = document.getElementById("taskSubject").value.trim();
  const priority = document.getElementById("taskPriority").value;
  const deadline = document.getElementById("taskDeadline").value;

  if (!title) {
    alert("Please enter a task title.");
    return;
  }

  tasks.push({
    id: Date.now(),
    title: title,
    subject: subject || "General",
    priority: priority,
    deadline: deadline,
    completed: false,
  });

  saveTasks();
  document.getElementById("taskForm").reset();
  document.getElementById("taskPriority").value = "Medium";
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map(function (task) {
    if (task.id === id) {
      task.completed = !task.completed;
    }
    return task;
  });
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(function (task) {
    return task.id !== id;
  });
  saveTasks();
  renderTasks();
}

function isOverdue(task) {
  if (!task.deadline || task.completed) {
    return false;
  }
  const today = new Date().toISOString().slice(0, 10);
  return task.deadline < today;
}

function renderTasks() {
  const taskList = document.getElementById("taskList");
  taskList.innerHTML = "";

  const visibleTasks = tasks.filter(function (task) {
    if (currentFilter === "pending") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  if (visibleTasks.length === 0) {
    taskList.innerHTML = '<p class="empty-message">No tasks here yet. Add one above! 📚</p>';
  }

  visibleTasks.forEach(function (task) {
    const item = document.createElement("div");
    item.className = "task-item" + (task.completed ? " completed" : "");

    const deadlineText = task.deadline
      ? ' · 📅 <span class="' + (isOverdue(task) ? "overdue" : "") + '">' +
        escapeHtml(task.deadline) + (isOverdue(task) ? " (Overdue)" : "") + "</span>"
      : "";

    item.innerHTML =
      '<input type="checkbox" ' + (task.completed ? "checked" : "") + ">" +
      '<div class="task-info">' +
        '<div class="task-title"></div>' +
        '<div class="task-meta">📖 ' + escapeHtml(task.subject) + deadlineText + "</div>" +
      "</div>" +
      '<span class="priority-badge priority-' + escapeHtml(task.priority.toLowerCase()) + '">' +
        escapeHtml(task.priority) + "</span>" +
      '<button type="button" class="delete-btn" title="Delete task">🗑️</button>';

    item.querySelector(".task-title").textContent = task.title;
    item.querySelector('input[type="checkbox"]').addEventListener("change", function () {
      toggleTask(task.id);
    });
    item.querySelector(".delete-btn").addEventListener("click", function () {
      deleteTask(task.id);
    });

    taskList.appendChild(item);
  });

  updateStats();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(function (task) {
    return task.completed;
  }).length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("progressText").textContent = percent + "%";
  document.getElementById("progressBar").style.width = percent + "%";
}

// ---------- Filters ----------

document.querySelectorAll(".filter-btn").forEach(function (button) {
  button.addEventListener("click", function () {
    document.querySelectorAll(".filter-btn").forEach(function (btn) {
      btn.classList.remove("active");
    });
    button.classList.add("active");
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

document.getElementById("taskForm").addEventListener("submit", addTask);

// ---------- Pomodoro Timer ----------

let seconds = 25 * 60;
let isFocus = true;
let timerInterval = null;

function updateTimerDisplay() {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  document.getElementById("timerDisplay").textContent =
    String(minutes).padStart(2, "0") + ":" + String(remainingSeconds).padStart(2, "0");
  document.getElementById("sessionLabel").textContent =
    isFocus ? "Focus Session" : "Break Time";
}

function startPauseTimer() {
  const button = document.getElementById("startPauseBtn");

  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    button.textContent = "▶️ Start";
    return;
  }

  button.textContent = "⏸️ Pause";
  timerInterval = setInterval(function () {
    seconds--;

    if (seconds < 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      button.textContent = "▶️ Start";
      alert(isFocus ? "Focus session complete! Take a break. ☕" : "Break over! Back to studying. 📚");
      isFocus = !isFocus;
      seconds = isFocus ? 25 * 60 : 5 * 60;
    }

    updateTimerDisplay();
  }, 1000);
}

function resetTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  isFocus = true;
  seconds = 25 * 60;
  document.getElementById("startPauseBtn").textContent = "▶️ Start";
  updateTimerDisplay();
}

document.getElementById("startPauseBtn").addEventListener("click", startPauseTimer);
document.getElementById("resetBtn").addEventListener("click", resetTimer);

// ---------- Dark Mode ----------

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");
  document.getElementById("themeToggle").textContent =
    theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
}

document.getElementById("themeToggle").addEventListener("click", function () {
  const isDark = document.body.classList.contains("dark");
  const nextTheme = isDark ? "light" : "dark";
  localStorage.setItem(THEME_KEY, nextTheme);
  applyTheme(nextTheme);
});

// ---------- Start ----------

applyTheme(localStorage.getItem(THEME_KEY) || "light");
renderTasks();
updateTimerDisplay();
