# Field Index — Notes App

A notes app with inline form validation and full `localStorage` persistence, styled like a card-catalog / field-notebook system. Built with plain HTML, CSS, and JavaScript — no frameworks.

## Features

- **Create, edit, delete, search** notes
- **Inline validation** — empty title/content is blocked with a message under the field, no alert popups
- **Persistence** — every note is saved to `localStorage` immediately, so a refresh never loses data
- **Last-edited timestamp** on every note, shown as relative time ("5m ago") and falling back to a full date for older entries
- **Two-step delete** — click "Delete" once to arm it, click "Confirm?" to actually remove the note (auto-resets after 3s), so nothing is deleted by accident
- **Live search** across both title and content, with distinct empty states for "no notes yet" vs. "no results for this search"

## How to Run

Open `index.html` directly in any modern browser — no build step, no server required (all storage is client-side via `localStorage`).

## Approach to Structuring the localStorage Data

All notes are stored under a single `localStorage` key (`field-index:notes-v1`) as one JSON object with two fields: `nextId`, an auto-incrementing counter used to generate each note's catalog number, and `notes`, an array of note objects (`id`, `title`, `content`, `createdAt`, `updatedAt`). Using one key with a wrapping object — rather than one `localStorage` key per note — keeps reads and writes atomic: the whole list is loaded once on page load and rewritten as a whole on every change, so there's no risk of the array and a separate counter drifting out of sync. Storing `createdAt` and `updatedAt` as ISO timestamp strings (rather than pre-formatted display text) keeps the raw data timezone-safe and lets the UI compute relative time ("5m ago") freshly on every render instead of baking a stale string into storage. Finally, `JSON.parse` is wrapped in a try/catch on load so that corrupted or manually-edited storage falls back to an empty state instead of crashing the app.

## Submission Checklist (for you to complete)

The app itself is done, but a few submission steps are manual and outside what this code can do on its own:

- [ ] Record a 1–2 min screen recording: create a note, refresh the page, show it's still there
- [ ] Upload the video to LinkedIn and tag **Neurofive Solutions**
- [ ] Push this project to a GitHub repo and include the link in your submission
