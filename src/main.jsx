import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Plus, Search, Pin, Trash2, Moon, Sun, X, Check,
  MoreHorizontal, FileText, ChevronLeft, RotateCcw
} from "lucide-react";
import "./styles.css";

const STORAGE_KEY = "notes-app-v1";
const THEME_KEY = "notes-theme-v1";

const starterNotes = [
  {
    id: crypto.randomUUID(),
    title: "Welcome to Notes",
    content:
      "This is your private notes space. Everything you write is automatically saved in your browser using Local Storage.\n\nTry creating a new note, pinning an important one, or searching through your notes.",
    pinned: true,
    updatedAt: Date.now()
  },
  {
    id: crypto.randomUUID(),
    title: "Ideas",
    content:
      "• Build a portfolio\n• Learn React properly\n• Create a small project every week\n• Experiment with different UI styles",
    pinned: false,
    updatedAt: Date.now() - 86400000
  }
];

function loadNotes() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : starterNotes;
  } catch {
    return starterNotes;
  }
}

function formatDate(timestamp) {
  const date = new Date(timestamp);
  const now = new Date();
  const sameDay =
    date.getDate() === now.getDate() &&
    date.getMonth() === now.getMonth() &&
    date.getFullYear() === now.getFullYear();

  if (sameDay) {
    return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  }

  const diff = now - date;
  if (diff < 7 * 86400000) {
    return date.toLocaleDateString([], { weekday: "short" });
  }

  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined
  });
}

function App() {
  const [notes, setNotes] = useState(loadNotes);
  const [selectedId, setSelectedId] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    try {
      return saved ? JSON.parse(saved)[0]?.id ?? null : starterNotes[0].id;
    } catch {
      return starterNotes[0].id;
    }
  });
  const [query, setQuery] = useState("");
  const [dark, setDark] = useState(
    () => localStorage.getItem(THEME_KEY) === "dark"
  );
  const [mobileList, setMobileList] = useState(true);
  const [showMenu, setShowMenu] = useState(false);
  const [deletedNote, setDeletedNote] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();

    return [...notes]
      .filter((note) => {
        if (!q) return true;
        return (
          note.title.toLowerCase().includes(q) ||
          note.content.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return Number(b.pinned) - Number(a.pinned);
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, query]);

  const selected = notes.find((note) => note.id === selectedId) ?? null;

  function createNote() {
    const note = {
      id: crypto.randomUUID(),
      title: "",
      content: "",
      pinned: false,
      updatedAt: Date.now()
    };
    setNotes((prev) => [note, ...prev]);
    setSelectedId(note.id);
    setMobileList(false);
    setShowMenu(false);
  }

  function updateSelected(field, value) {
    if (!selected) return;
    setNotes((prev) =>
      prev.map((note) =>
        note.id === selected.id
          ? { ...note, [field]: value, updatedAt: Date.now() }
          : note
      )
    );
  }

  function togglePin(id) {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? { ...note, pinned: !note.pinned, updatedAt: Date.now() }
          : note
      )
    );
  }

  function deleteNote(id) {
    const note = notes.find((item) => item.id === id);
    if (!note) return;

    setDeletedNote(note);
    setNotes((prev) => prev.filter((item) => item.id !== id));

    const remaining = notes.filter((item) => item.id !== id);
    setSelectedId(remaining[0]?.id ?? null);
    setShowMenu(false);
  }

  function undoDelete() {
    if (!deletedNote) return;
    setNotes((prev) => [deletedNote, ...prev]);
    setSelectedId(deletedNote.id);
    setDeletedNote(null);
  }

  return (
    <div className="app">
      <aside className={`sidebar ${mobileList ? "mobile-visible" : ""}`}>
        <div className="brand-row">
          <div className="brand">
            <div className="brand-mark"><FileText size={19} /></div>
            <span>Notes</span>
          </div>
          <button className="icon-button" onClick={() => setDark(!dark)} title="Toggle theme">
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
        </div>

        <button className="new-note" onClick={createNote}>
          <Plus size={20} />
          New note
        </button>

        <div className="search-box">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
          />
          {query && (
            <button className="clear-search" onClick={() => setQuery("")}>
              <X size={15} />
            </button>
          )}
        </div>

        <div className="notes-label">
          <span>MY NOTES</span>
          <span>{filteredNotes.length}</span>
        </div>

        <div className="note-list">
          {filteredNotes.map((note) => (
            <button
              className={`note-card ${selectedId === note.id ? "active" : ""}`}
              key={note.id}
              onClick={() => {
                setSelectedId(note.id);
                setMobileList(false);
              }}
            >
              <div className="note-card-top">
                <span className="note-title">
                  {note.title.trim() || "Untitled note"}
                </span>
                {note.pinned && <Pin size={14} fill="currentColor" />}
              </div>
              <p>{note.content.trim() || "No content yet..."}</p>
              <span className="note-date">{formatDate(note.updatedAt)}</span>
            </button>
          ))}

          {filteredNotes.length === 0 && (
            <div className="empty-search">
              <Search size={24} />
              <strong>No notes found</strong>
              <span>Try a different search.</span>
            </div>
          )}
        </div>

        <div className="storage-status">
          <span className="status-dot" />
          Saved locally
        </div>
      </aside>

      <main className="editor-area">
        {!selected ? (
          <div className="empty-editor">
            <div className="empty-icon"><FileText size={32} /></div>
            <h2>Your notes, your space.</h2>
            <p>Create a note to get started.</p>
            <button className="new-note compact" onClick={createNote}>
              <Plus size={18} /> New note
            </button>
          </div>
        ) : (
          <>
            <header className="editor-header">
              <button
                className="back-button"
                onClick={() => setMobileList(true)}
                title="Back to notes"
              >
                <ChevronLeft size={21} />
              </button>

              <div className="save-indicator">
                <Check size={15} />
                Saved
              </div>

              <div className="editor-actions">
                <button
                  className={`icon-button ${selected.pinned ? "pinned" : ""}`}
                  onClick={() => togglePin(selected.id)}
                  title={selected.pinned ? "Unpin note" : "Pin note"}
                >
                  <Pin size={19} fill={selected.pinned ? "currentColor" : "none"} />
                </button>

                <div className="menu-wrap">
                  <button
                    className="icon-button"
                    onClick={() => setShowMenu(!showMenu)}
                    title="More"
                  >
                    <MoreHorizontal size={20} />
                  </button>

                  {showMenu && (
                    <div className="dropdown">
                      <button onClick={() => deleteNote(selected.id)}>
                        <Trash2 size={16} /> Delete note
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </header>

            <section className="editor">
              <input
                className="title-input"
                value={selected.title}
                onChange={(e) => updateSelected("title", e.target.value)}
                placeholder="Untitled note"
                autoFocus={!selected.title}
              />

              <div className="meta">
                Last edited {formatDate(selected.updatedAt)}
              </div>

              <textarea
                className="content-input"
                value={selected.content}
                onChange={(e) => updateSelected("content", e.target.value)}
                placeholder="Start writing..."
              />
            </section>
          </>
        )}
      </main>

      {deletedNote && (
        <div className="toast">
          <span>Note deleted</span>
          <button onClick={undoDelete}><RotateCcw size={15} /> Undo</button>
          <button className="toast-close" onClick={() => setDeletedNote(null)}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>
);