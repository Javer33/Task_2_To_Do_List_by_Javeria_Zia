const STORAGE_KEY = "todo-tasks";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentFilter = "all";

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const stats = document.getElementById("stats");
const progressFill = document.getElementById("progressFill");
const footer = document.getElementById("footer");
const clearBtn = document.getElementById("clearBtn");
const filterBtns = document.querySelectorAll(".filter-btn");

function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }

function render() {
  const pending = tasks.filter(t => !t.completed).length;
  const done = tasks.length - pending;
  const progress = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  stats.textContent = tasks.length === 0
    ? "No tasks yet"
    : pending + " pending · " + done + " done";
  progressFill.style.width = progress + "%";
  footer.style.display = done > 0 ? "block" : "none";

  const filtered = tasks.filter(t =>
    currentFilter === "all" ? true : currentFilter === "pending" ? !t.completed : t.completed
  );

  taskList.innerHTML = "";
  if (filtered.length === 0 && tasks.length > 0) {
    taskList.innerHTML = '<div class="empty">No tasks in this category</div>';
    return;
  }
  if (tasks.length === 0) {
    taskList.innerHTML = '<div class="empty">Add your first task above! ✨</div>';
    return;
  }

  filtered.forEach(task => {
    const li = document.createElement("li");
    if (task.completed) li.classList.add("completed");

    li.innerHTML = `
      <div class="check-circle" data-id="${task.id}">${task.completed ? "✓" : ""}</div>
      <span class="task-text" data-id="${task.id}">${escapeHtml(task.text)}</span>
      <div class="actions">
        <button class="action-btn edit" data-id="${task.id}" title="Edit">✎</button>
        <button class="action-btn delete" data-id="${task.id}" title="Delete">✕</button>
      </div>
    `;
    taskList.appendChild(li);
  });
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function addTask() {
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.unshift({ id: Date.now().toString(), text, completed: false });
  taskInput.value = "";
  taskInput.focus();
  save(); render();
}

addBtn.addEventListener("click", addTask);
taskInput.addEventListener("keydown", e => { if (e.key === "Enter") addTask(); });

taskList.addEventListener("click", e => {
  const target = e.target;
  const id = target.dataset.id;
  if (!id) return;

  if (target.classList.contains("check-circle") || target.classList.contains("task-text")) {
    const task = tasks.find(t => t.id === id);
    if (task) task.completed = !task.completed;
    save(); render();
  }

  if (target.classList.contains("delete")) {
    tasks = tasks.filter(t => t.id !== id);
    save(); render();
  }

  if (target.classList.contains("edit")) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const li = target.closest("li");
    const span = li.querySelector(".task-text");
    const actions = li.querySelector(".actions");

    const input = document.createElement("input");
    input.className = "edit-input";
    input.value = task.text;
    span.replaceWith(input);
    input.focus();

    actions.innerHTML = `
      <button class="action-btn save" title="Save">✓</button>
      <button class="action-btn cancel" title="Cancel">✕</button>
    `;

    const saveEdit = () => {
      const val = input.value.trim();
      if (val) task.text = val;
      save(); render();
    };

    actions.querySelector(".save").addEventListener("click", saveEdit);
    actions.querySelector(".cancel").addEventListener("click", () => render());
    input.addEventListener("keydown", e => {
      if (e.key === "Enter") saveEdit();
      if (e.key === "Escape") render();
    });
  }
});

filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.completed);
  save(); render();
});

render();