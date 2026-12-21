// Get the HTML elements that JavaScript needs to work with.
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const filterSelect = document.getElementById("filter-select");
const emptyMessage = document.getElementById("empty-message");
const formMessage = document.getElementById("form-message");
const submitButton = document.getElementById("submit-button");

// Load saved tasks from the browser. If there are none, start with an empty array.
let tasks = JSON.parse(localStorage.getItem("studentTasks")) || [];
let editingTaskId = null;

// Save the current tasks so they remain after the browser is closed.
function saveTasks() {
  localStorage.setItem("studentTasks", JSON.stringify(tasks));
}

// Update the task totals shown on the page.
function updateCounts() {
  const completed = tasks.filter(task => task.completed).length;
  document.getElementById("total-count").textContent = tasks.length;
  document.getElementById("completed-count").textContent = completed;
  document.getElementById("pending-count").textContent = tasks.length - completed;
}

// Display tasks based on the selected filter.
function renderTasks() {
  taskList.innerHTML = "";
  const filter = filterSelect.value;

  const visibleTasks = tasks.filter(task => {
    if (filter === "pending") return !task.completed;
    if (filter === "completed") return task.completed;
    return true;
  });

  emptyMessage.hidden = visibleTasks.length > 0;

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = task.completed ? "task-item completed" : "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as completed`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => startEditing(task.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    actions.append(editButton, deleteButton);
    item.append(checkbox, text, actions);
    taskList.appendChild(item);
  });

  updateCounts();
}

// Add a task or save changes to the task currently being edited.
taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (!text) {
    formMessage.textContent = "Please enter a task.";
    return;
  }

  if (editingTaskId !== null) {
    const task = tasks.find(item => item.id === editingTaskId);
    if (task) task.text = text;
    editingTaskId = null;
    submitButton.textContent = "Add task";
  } else {
    tasks.push({
      id: Date.now(),
      text: text,
      completed: false
    });
  }

  formMessage.textContent = "";
  taskInput.value = "";
  saveTasks();
  renderTasks();
  taskInput.focus();
});

// Put a task into the input box so the user can edit it.
function startEditing(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;

  taskInput.value = task.text;
  editingTaskId = id;
  submitButton.textContent = "Save changes";
  formMessage.textContent = "";
  taskInput.focus();
}

// Change a task between pending and completed.
function toggleTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;

  task.completed = !task.completed;
  saveTasks();
  renderTasks();
}

// Remove one task.
function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);

  if (editingTaskId === id) {
    editingTaskId = null;
    taskInput.value = "";
    submitButton.textContent = "Add task";
  }

  saveTasks();
  renderTasks();
}

// Refresh the list when the user chooses a different filter.
filterSelect.addEventListener("change", renderTasks);

// Remove every completed task.
document.getElementById("clear-completed").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

// Show the saved tasks when the page first opens.
renderTasks();
