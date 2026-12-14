const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyMessage = document.querySelector("#empty-message");
const taskTemplate = document.querySelector("#task-template");
const STORAGE_KEY = "tasks";

let tasks = loadTasks();

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(savedTasks)) {
      return [];
    }

    return savedTasks.filter((task) => (
      task
      && typeof task.id === "string"
      && typeof task.text === "string"
      && typeof task.completed === "boolean"
    ));
  } catch (error) {
    console.warn("No se pudieron cargar las tareas guardadas.", error);
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function setTasks(nextTasks) {
  tasks = nextTasks;
  saveTasks();
  renderTasks();
}

function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function updateEmptyState() {
  emptyMessage.hidden = tasks.length > 0;
}

function renderTasks() {
  const fragment = document.createDocumentFragment();

  tasks.forEach((task) => {
    const item = taskTemplate.content.firstElementChild.cloneNode(true);
    const text = item.querySelector(".task-text");
    const toggleButton = item.querySelector('[data-action="toggle"]');
    const deleteButton = item.querySelector('[data-action="delete"]');

    item.dataset.id = task.id;
    item.classList.add(task.completed ? "is-complete" : "is-pending");
    text.textContent = task.text;

    toggleButton.textContent = task.completed ? "Undo" : "Check";
    toggleButton.setAttribute(
      "aria-label",
      `${task.completed ? "Deshacer" : "Marcar como hecha"} tarea: ${task.text}`
    );
    deleteButton.setAttribute("aria-label", `Eliminar tarea: ${task.text}`);

    fragment.append(item);
  });

  taskList.replaceChildren(fragment);
  updateEmptyState();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const taskText = taskInput.value.trim();

  if (!taskText) {
    window.alert("Por favor, ingresa una tarea.");
    taskInput.focus();
    return;
  }

  setTasks([...tasks, {
    id: createTaskId(),
    text: taskText,
    completed: false
  }]);
  taskForm.reset();
  taskInput.focus();
});

taskList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const item = button.closest(".task-item");
  const taskId = item?.dataset.id;
  if (!taskId) {
    return;
  }

  if (button.dataset.action === "toggle") {
    setTasks(tasks.map((task) => (
      task.id === taskId
        ? { ...task, completed: !task.completed }
        : task
    )));
  }

  if (button.dataset.action === "delete") {
    setTasks(tasks.filter((task) => task.id !== taskId));
  }
});

renderTasks();
