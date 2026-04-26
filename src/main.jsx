import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Check,
  ChevronDown,
  Clock3,
  Copy,
  Edit3,
  Folder,
  Inbox,
  Layers3,
  Library,
  Plus,
  Search,
  Sparkles,
  Star,
  Tag,
  Trash2,
} from "lucide-react";
import "./styles.css";

const seedPrompts = [
  {
    id: "p-1",
    title: "Product Requirements Draft",
    body: "Act as a senior product partner. Turn the notes below into a concise PRD with goals, non-goals, user stories, risks, and launch criteria.\n\nNotes:\n{{notes}}",
    folder: "Product",
    tags: ["planning", "prd"],
    favorite: true,
    updatedAt: "Today, 4:12 PM",
    usedAt: "12 uses",
  },
  {
    id: "p-2",
    title: "Cold Email Rewrite",
    body: "Rewrite this email so it is shorter, warmer, and specific. Keep the ask clear and remove jargon.\n\nAudience: {{audience}}\nDraft: {{draft}}",
    folder: "Writing",
    tags: ["email", "sales"],
    favorite: false,
    updatedAt: "Yesterday",
    usedAt: "31 uses",
  },
  {
    id: "p-3",
    title: "Linear Bug Report",
    body: "Convert these debugging notes into a structured issue with title, expected behavior, actual behavior, reproduction steps, and likely owner.\n\n{{debug_notes}}",
    folder: "Engineering",
    tags: ["bugs", "triage"],
    favorite: true,
    updatedAt: "Apr 22",
    usedAt: "18 uses",
  },
  {
    id: "p-4",
    title: "Meeting Summary",
    body: "Summarize this transcript into decisions, open questions, owners, and follow-up tasks. Keep it skimmable.\n\nTranscript:\n{{transcript}}",
    folder: "Operations",
    tags: ["meetings", "summary"],
    favorite: false,
    updatedAt: "Apr 18",
    usedAt: "44 uses",
  },
  {
    id: "p-5",
    title: "Research Synthesis",
    body: "Synthesize the following sources into key themes, contradictions, evidence quality, and recommendations. Cite source numbers inline.\n\n{{sources}}",
    folder: "Research",
    tags: ["analysis", "sources"],
    favorite: false,
    updatedAt: "Apr 14",
    usedAt: "9 uses",
  },
  {
    id: "p-6",
    title: "Design Critique",
    body: "Review this UI from the perspective of information hierarchy, affordance, interaction cost, accessibility, and visual polish. Prioritize concrete fixes.\n\n{{context}}",
    folder: "Design",
    tags: ["ui", "review"],
    favorite: true,
    updatedAt: "Apr 10",
    usedAt: "16 uses",
  },
];

const folders = ["All", "Favorites", "Recent", "Product", "Writing", "Engineering", "Research", "Design", "Operations"];

function loadPrompts() {
  const saved = localStorage.getItem("prompt-library-items");
  if (!saved) return seedPrompts;
  try {
    return JSON.parse(saved);
  } catch {
    return seedPrompts;
  }
}

function App() {
  const [prompts, setPrompts] = useState(loadPrompts);
  const [activeFolder, setActiveFolder] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(prompts[0]?.id);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState("grid");
  const [sortMode, setSortMode] = useState("updated");

  const selected = prompts.find((prompt) => prompt.id === selectedId) ?? prompts[0];

  const visiblePrompts = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = prompts.filter((prompt) => {
      const matchesFolder =
        activeFolder === "All" ||
        (activeFolder === "Favorites" && prompt.favorite) ||
        activeFolder === "Recent" ||
        (activeFolder === "Untagged" && prompt.tags.length === 0) ||
        (activeFolder === "Shared" && prompt.shared) ||
        prompt.folder === activeFolder;
      const matchesQuery =
        !normalized ||
        [prompt.title, prompt.body, prompt.folder, ...prompt.tags]
          .join(" ")
          .toLowerCase()
          .includes(normalized);
      return matchesFolder && matchesQuery;
    });
    return [...filtered].sort((a, b) => {
      if (sortMode === "title") return a.title.localeCompare(b.title);
      return prompts.indexOf(a) - prompts.indexOf(b);
    });
  }, [prompts, activeFolder, query, sortMode]);

  const persist = (nextPrompts) => {
    setPrompts(nextPrompts);
    localStorage.setItem("prompt-library-items", JSON.stringify(nextPrompts));
  };

  const updatePrompt = (id, patch) => {
    persist(prompts.map((prompt) => (prompt.id === id ? { ...prompt, ...patch } : prompt)));
  };

  const createPrompt = () => {
    const next = {
      id: `p-${Date.now()}`,
      title: "Untitled Prompt",
      body: "Write your reusable prompt here. Use {{variables}} for anything you change often.",
      folder: "Product",
      tags: ["draft"],
      favorite: false,
      updatedAt: "Just now",
      usedAt: "0 uses",
    };
    persist([next, ...prompts]);
    setSelectedId(next.id);
    setActiveFolder("All");
  };

  const deletePrompt = (id) => {
    const next = prompts.filter((prompt) => prompt.id !== id);
    persist(next);
    setSelectedId(next[0]?.id);
  };

  const copyPrompt = async () => {
    if (!selected) return;
    await navigator.clipboard.writeText(selected.body);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  const folderCounts = folders.reduce((acc, folder) => {
    acc[folder] =
      folder === "All"
        ? prompts.length
        : folder === "Favorites"
          ? prompts.filter((prompt) => prompt.favorite).length
          : folder === "Recent"
            ? prompts.length
            : prompts.filter((prompt) => prompt.folder === folder).length;
    return acc;
  }, {});

  const smartCollections = [
    { name: "Favorites", icon: Star, count: prompts.filter((prompt) => prompt.favorite).length, tone: "lime" },
    { name: "Recent", icon: Clock3, count: prompts.length, tone: "blue" },
    { name: "Untagged", icon: Tag, count: prompts.filter((prompt) => prompt.tags.length === 0).length, tone: "gray" },
    { name: "Shared", icon: Layers3, count: prompts.filter((prompt) => prompt.shared).length, tone: "violet" },
  ];

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">
            <Library size={17} />
          </div>
          <div>
            <strong>Promptbase</strong>
            <span>Personal library</span>
          </div>
        </div>

        <button className="new-button" onClick={createPrompt}>
          <Plus size={16} />
          New prompt
        </button>

        <nav className="nav-group" aria-label="Prompt folders">
          {folders.map((folder) => {
            const Icon =
              folder === "All"
                ? Inbox
                : folder === "Favorites"
                  ? Star
                  : folder === "Recent"
                    ? Clock3
                    : Folder;
            return (
              <button
                key={folder}
                className={activeFolder === folder ? "nav-item active" : "nav-item"}
                onClick={() => setActiveFolder(folder)}
              >
                <Icon size={15} />
                <span>{folder}</span>
                <small>{folderCounts[folder]}</small>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="usage-meter">
            <span />
          </div>
          <p>{prompts.length} saved prompts</p>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div className="search-box">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search prompts, folders, tags..."
            />
            <kbd>/</kbd>
          </div>
        </header>

        <div className="content-grid gallery-layout">
          <section className="prompt-list gallery-pane" aria-label="Saved prompts">
            <div className="section-heading">
              <div>
                <span>{activeFolder}</span>
                <h1>Library</h1>
              </div>
              <button className="sort-button" onClick={() => setSortMode(sortMode === "updated" ? "title" : "updated")}>
                {sortMode === "updated" ? "Updated" : "Title"}
                <ChevronDown size={14} />
              </button>
            </div>

            <div className="collection-grid" aria-label="Smart collections">
              {smartCollections.map((collection) => {
                const Icon = collection.icon;
                return (
                  <button
                    key={collection.name}
                    className={activeFolder === collection.name ? `collection-card ${collection.tone} active` : `collection-card ${collection.tone}`}
                    onClick={() => setActiveFolder(collection.name)}
                  >
                    <Icon size={16} />
                    <span>{collection.name}</span>
                    <strong>{collection.count}</strong>
                  </button>
                );
              })}
            </div>

            <div className="gallery-topline">
              <span>{visiblePrompts.length} prompts</span>
              <div>
                <button className={viewMode === "grid" ? "view-chip active" : "view-chip"} onClick={() => setViewMode("grid")}>
                  Grid
                </button>
                <button className={viewMode === "list" ? "view-chip active" : "view-chip"} onClick={() => setViewMode("list")}>
                  List
                </button>
              </div>
            </div>

            <div className={viewMode === "grid" ? "prompt-grid" : "prompt-grid list-view"}>
              {visiblePrompts.map((prompt) => (
                <button
                  key={prompt.id}
                  className={selected?.id === prompt.id ? "prompt-card selected" : "prompt-card"}
                  onClick={() => setSelectedId(prompt.id)}
                >
                  <span className="card-head">
                    <span className="folder-badge">{prompt.folder}</span>
                    <Star size={15} fill={prompt.favorite ? "currentColor" : "none"} />
                  </span>
                  <span className="card-body">
                    <strong>{prompt.title}</strong>
                    <small>{prompt.body}</small>
                    <span className="tag-line">
                      {prompt.tags.map((tagName) => (
                        <em key={tagName}>{tagName}</em>
                      ))}
                    </span>
                  </span>
                  <span className="card-meta">
                    <small>{prompt.updatedAt}</small>
                    <small>{prompt.usedAt}</small>
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="detail-pane expanded-card" aria-label="Prompt detail">
            {selected ? (
              <>
                <div className="detail-toolbar">
                  <button
                    className={selected.favorite ? "favorite-button active" : "favorite-button"}
                    onClick={() => updatePrompt(selected.id, { favorite: !selected.favorite })}
                  >
                    <Star size={16} fill={selected.favorite ? "currentColor" : "none"} />
                    Favorite
                  </button>
                  <div className="toolbar-actions">
                    <button className="icon-button" onClick={copyPrompt} aria-label="Copy prompt">
                      {copied ? <Check size={17} /> : <Copy size={17} />}
                    </button>
                    <button className="icon-button danger" onClick={() => deletePrompt(selected.id)} aria-label="Delete prompt">
                      <Trash2 size={17} />
                    </button>
                  </div>
                </div>

                <textarea
                  className="title-input"
                  value={selected.title}
                  rows={2}
                  onChange={(event) => updatePrompt(selected.id, { title: event.target.value, updatedAt: "Just now" })}
                />

                <div className="expanded-preview">
                  <div>
                    <span>Preview</span>
                    <strong>{selected.folder}</strong>
                  </div>
                  <p>{selected.body}</p>
                </div>

                <div className="field-grid">
                  <label>
                    <Folder size={14} />
                    <select
                      value={selected.folder}
                      onChange={(event) => updatePrompt(selected.id, { folder: event.target.value, updatedAt: "Just now" })}
                    >
                      {folders.filter((folder) => !["All", "Favorites", "Recent"].includes(folder)).map((folder) => (
                        <option key={folder}>{folder}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <Tag size={14} />
                    <input
                      value={selected.tags.join(", ")}
                      onChange={(event) =>
                        updatePrompt(selected.id, {
                          tags: event.target.value
                            .split(",")
                            .map((tagName) => tagName.trim())
                            .filter(Boolean),
                          updatedAt: "Just now",
                        })
                      }
                    />
                  </label>
                </div>

                <textarea
                  className="prompt-editor"
                  value={selected.body}
                  onChange={(event) => updatePrompt(selected.id, { body: event.target.value, updatedAt: "Just now" })}
                />

                <div className="history-panel">
                  <div className="history-heading">
                    <Sparkles size={15} />
                    <span>Older versions</span>
                  </div>
                  <HistoryItem title="Polished reusable variables" time="Today, 4:12 PM" />
                  <HistoryItem title="Added output constraints" time="Apr 22, 9:30 AM" />
                  <HistoryItem title="Initial saved prompt" time="Apr 14, 2:08 PM" />
                </div>
              </>
            ) : (
              <div className="empty-state">
                <Edit3 size={22} />
                <span>Create a prompt to start your library.</span>
              </div>
            )}
          </section>
        </div>
      </section>
    </main>
  );
}

function HistoryItem({ title, time }) {
  return (
    <div className="history-item">
      <span />
      <div>
        <strong>{title}</strong>
        <small>{time}</small>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
