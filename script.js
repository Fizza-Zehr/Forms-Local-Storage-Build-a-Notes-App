"use strict";

/* ==========================================================================
   Field Index — Notes App
   Vanilla JS · localStorage persistence · inline validation
   ========================================================================== */

const STORAGE_KEY = "field-index:notes-v1";

/* ==========================================================================
   Storage layer
   Schema: { nextId: number, notes: [{ id, title, content, createdAt, updatedAt }] }
   ========================================================================== */
function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    return { nextId: 1, notes: [] };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.notes)) {
      return { nextId: 1, notes: [] };
    }
    return parsed;
  } catch (err) {
    // Corrupted storage — start fresh rather than crash the app.
    return { nextId: 1, notes: [] };
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let appData = loadData();

/* ==========================================================================
   DOM references
   ========================================================================== */
const newNoteBtn = document.getElementById("newNoteBtn");
const searchInput = document.getElementById("searchInput");

const editorCard = document.getElementById("editorCard");
const noteForm = document.getElementById("noteForm");
const noteIdInput = document.getElementById("noteId");
const titleInput = document.getElementById("titleInput");
const contentInput = document.getElementById("contentInput");
const titleError = document.getElementById("titleError");
const contentError = document.getElementById("contentError");
const contentCount = document.getElementById("contentCount");
const cancelBtn = document.getElementById("cancelBtn");
const saveBtn = document.getElementById("saveBtn");

const noteGrid = document.getElementById("noteGrid");
const noteCount = document.getElementById("noteCount");
const emptyStateNoNotes = document.getElementById("emptyStateNoNotes");
const emptyStateNoResults = document.getElementById("emptyStateNoResults");
const noteCardTemplate = document.getElementById("noteCardTemplate");

let currentSearch = "";

/* ==========================================================================
   Validation
   ========================================================================== */
function validateNote(title, content) {
  const errors = { title: "", content: "" };

  if (!title.trim()) {
    errors.title = "Title can't be empty.";
  } else if (title.trim().length > 80) {
    errors.title = "Title must be 80 characters or fewer.";
  }

  if (!content.trim()) {
    errors.content = "Content can't be empty.";
  } else if (content.trim().length > 2000) {
    errors.content = "Content must be 2000 characters or fewer.";
  }

  return errors;
}

function applyValidationUI(errors) {
  titleError.textContent = errors.title;
  contentError.textContent = errors.content;

  titleInput.parentElement.classList.toggle("field--invalid", Boolean(errors.title));
  contentInput.parentElement.classList.toggle("field--invalid", Boolean(errors.content));

  return !errors.title && !errors.content;
}

function clearValidationUI() {
  titleError.textContent = "";
  contentError.textContent = "";
  titleInput.parentElement.classList.remove("field--invalid");
  contentInput.parentElement.classList.remove("field--invalid");
}

/* ==========================================================================
   Editor open/close
   ========================================================================== */
function openEditor(note) {
  clearValidationUI();
  noteForm.reset();

  if (note) {
    noteIdInput.value = note.id;
    titleInput.value = note.title;
    contentInput.value = note.content;
    saveBtn.textContent = "Save changes";
  } else {
    noteIdInput.value = "";
    saveBtn.textContent = "Save entry";
  }

  updateCharCount();
  editorCard.hidden = false;
  titleInput.focus();
  editorCard.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeEditor() {
  editorCard.hidden = true;
  noteForm.reset();
  clearValidationUI();
}

function updateCharCount() {
  contentCount.textContent = `${contentInput.value.length} / 2000`;
}

/* ==========================================================================
   CRUD operations
   ========================================================================== */
function createNote(title, content) {
  const now = new Date().toISOString();
  const note = {
    id: appData.nextId,
    title: title.trim(),
    content: content.trim(),
    createdAt: now,
    updatedAt: now,
  };
  appData.nextId += 1;
  appData.notes.unshift(note);
  saveData(appData);
}

function updateNote(id, title, content) {
  const note = appData.notes.find((n) => n.id === id);
  if (!note) return;
  note.title = title.trim();
  note.content = content.trim();
  note.updatedAt = new Date().toISOString();
  saveData(appData);
}

function deleteNote(id) {
  appData.notes = appData.notes.filter((n) => n.id !== id);
  saveData(appData);
}

/* ==========================================================================
   Formatting helpers
   ========================================================================== */
function formatTimestamp(isoString) {
  const date = new Date(isoString);
  const now = new Date();
  const diffMs = now - date;
  const diffMin = Math.round(diffMs / 60000);

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;

  const diffHours = Math.round(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  return date.toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }) +
    " · " +
    date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function catalogNumber(id) {
  return `№ ${String(id).padStart(4, "0")}`;
}

/* ==========================================================================
   Rendering
   ========================================================================== */
function getFilteredNotes() {
  const query = currentSearch.trim().toLowerCase();
  if (!query) return appData.notes;

  return appData.notes.filter((note) => {
    return (
      note.title.toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query)
    );
  });
}

function render() {
  const notes = getFilteredNotes();

  noteGrid.innerHTML = "";

  const hasAnyNotes = appData.notes.length > 0;
  const hasResults = notes.length > 0;

  emptyStateNoNotes.hidden = hasAnyNotes;
  emptyStateNoResults.hidden = !hasAnyNotes || hasResults;
  noteGrid.hidden = !hasResults;

  if (!hasAnyNotes) {
    noteCount.textContent = "";
  } else {
    noteCount.textContent = currentSearch
      ? `${notes.length} of ${appData.notes.length} ${appData.notes.length === 1 ? "entry" : "entries"} match`
      : `${appData.notes.length} ${appData.notes.length === 1 ? "entry" : "entries"} catalogued`;
  }

  notes.forEach((note) => {
    const fragment = noteCardTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".note-card");
    card.dataset.id = note.id;

    fragment.querySelector(".note-card__stamp").textContent = catalogNumber(note.id);
    fragment.querySelector(".note-card__title").textContent = note.title;
    fragment.querySelector(".note-card__content").textContent = note.content;

    const timeEl = fragment.querySelector(".note-card__time");
    timeEl.textContent = `Last edited ${formatTimestamp(note.updatedAt)}`;
    timeEl.setAttribute("datetime", note.updatedAt);

    const editBtn = fragment.querySelector(".note-card__edit");
    const deleteBtn = fragment.querySelector(".note-card__delete");

    editBtn.addEventListener("click", () => openEditor(note));
    deleteBtn.addEventListener("click", () => handleDeleteClick(deleteBtn, note.id));

    noteGrid.appendChild(fragment);
  });
}

/* ==========================================================================
   Delete with inline confirm (click once to arm, again to confirm)
   ========================================================================== */
function handleDeleteClick(button, id) {
  if (button.dataset.armed === "true") {
    deleteNote(id);
    render();
    return;
  }

  button.dataset.armed = "true";
  button.textContent = "Confirm?";
  button.classList.add("icon-btn--confirm");

  const reset = () => {
    button.dataset.armed = "false";
    button.textContent = "Delete";
    button.classList.remove("icon-btn--confirm");
  };

  // Revert the confirm state if the user doesn't follow through.
  setTimeout(() => {
    if (button.dataset.armed === "true" && document.body.contains(button)) {
      reset();
    }
  }, 3000);
}

/* ==========================================================================
   Event listeners
   ========================================================================== */
newNoteBtn.addEventListener("click", () => openEditor(null));
cancelBtn.addEventListener("click", closeEditor);

contentInput.addEventListener("input", updateCharCount);

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = titleInput.value;
  const content = contentInput.value;
  const errors = validateNote(title, content);
  const isValid = applyValidationUI(errors);

  if (!isValid) return;

  const id = noteIdInput.value ? Number(noteIdInput.value) : null;

  if (id) {
    updateNote(id, title, content);
  } else {
    createNote(title, content);
  }

  closeEditor();
  render();
});

searchInput.addEventListener("input", (event) => {
  currentSearch = event.target.value;
  render();
});

/* ==========================================================================
   Init
   ========================================================================== */
render();
