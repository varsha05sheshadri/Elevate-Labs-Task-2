// Daily Tasks - To-Do List
// Built with vanilla JavaScript (ES6), HTML and CSS only.

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyCopy = document.querySelector("#empty-copy");
const taskCount = document.querySelector("#task-count");
const remainingCount = document.querySelector("#remaining-count");
const progressFill = document.querySelector("#progress-fill");
const progressPercent = document.querySelector("#progress-percent");
const progressBar = document.querySelector("#progress-bar");
const progressSummary = document.querySelector("#progress-summary");
const clearCompletedButton = document.querySelector("#clear-completed");
const todayDate = document.querySelector("#today-date");
const filterButtons = document.querySelectorAll(".filter-button");

let tasks = [];
let currentFilter = "all";

todayDate.textContent = new Intl.DateTimeFormat("en", {
  weekday: "short", month: "short", day: "numeric"
}).format(new Date());

function addTask(taskText) {
  const cleanText = taskText.trim();
  if (!cleanText) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: Date.now() + Math.random(),
    text: cleanText,
    completed: false
  });

  renderTasks();
  taskForm.reset();
  taskInput.focus();
}

function toggleTask(taskId) {
  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, completed: !task.completed } : task
  );
  renderTasks();
}

function removeTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  renderTasks();
}

function clearCompletedTasks() {
  tasks = tasks.filter((task) => !task.completed);
  renderTasks();
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task-item${task.completed ? " completed" : ""}`;
  item.dataset.taskId = String(task.id);

  const toggleButton = document.createElement("button");
  toggleButton.className = "complete-toggle";
  toggleButton.type = "button";
  toggleButton.dataset.action = "toggle";
  toggleButton.setAttribute("aria-label", task.completed ? "Mark task as active" : "Mark task as completed");
  toggleButton.setAttribute("aria-pressed", String(task.completed));
  toggleButton.textContent = task.completed ? "✓" : "";

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;

  const removeButton = document.createElement("button");
  removeButton.className = "remove-button";
  removeButton.type = "button";
  removeButton.dataset.action = "remove";
  removeButton.setAttribute("aria-label", `Remove task: ${task.text}`);
  removeButton.textContent = "×";

  item.append(toggleButton, text, removeButton);
  return item;
}

function updateSummary() {
  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length;
  const remaining = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  taskCount.textContent = `${total} ${total === 1 ? "task" : "tasks"}`;
  remainingCount.textContent = remaining === 0
    ? (total === 0 ? "You're all caught up." : "Everything is complete. Great work!")
    : `${remaining} ${remaining === 1 ? "task" : "tasks"} left to go`;
  progressSummary.textContent = `${completed} of ${total} completed`;
  progressPercent.textContent = `${percentage}%`;
  progressFill.style.width = `${percentage}%`;
  progressBar.setAttribute("aria-valuenow", String(percentage));
  clearCompletedButton.disabled = completed === 0;
}

function renderTasks() {
  taskList.replaceChildren();

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });

  visibleTasks.forEach((task) => taskList.append(createTaskElement(task)));
  emptyState.hidden = visibleTasks.length > 0;

  if (tasks.length === 0) {
    emptyTitle.textContent = "Your list is clear.";
    emptyCopy.textContent = "Add a task above and make a start.";
  } else if (visibleTasks.length === 0 && currentFilter === "active") {
    emptyTitle.textContent = "All caught up!";
    emptyCopy.textContent = "There are no active tasks right now.";
  } else if (visibleTasks.length === 0 && currentFilter === "completed") {
    emptyTitle.textContent = "Nothing completed yet.";
    emptyCopy.textContent = "Finished tasks will appear here.";
  }

  updateSummary();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  addTask(taskInput.value);
});

// Event delegation: one listener handles buttons for every task item.
taskList.addEventListener("click", (event) => {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) return;

  const taskItem = actionButton.closest(".task-item");
  if (!taskItem) return;

  const taskId = Number(taskItem.dataset.taskId);
  if (actionButton.dataset.action === "toggle") toggleTask(taskId);
  if (actionButton.dataset.action === "remove") removeTask(taskId);
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });
    renderTasks();
  });
});

clearCompletedButton.addEventListener("click", clearCompletedTasks);

renderTasks();
