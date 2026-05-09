'use client';

import { useEffect, useMemo, useState } from "react";
import BlockEditor from "./components/BlockEditor";
import PageSidebar from "./components/PageSidebar";
import PreviewPane from "./components/PreviewPane";

// ==========================================
// 1. TYPESCRIPT DEFINITIONS
// ==========================================
export type BlockType = "text" | "equation" | "html" | "video" | "slide";

export interface Block {
  id: string;
  type: BlockType;
  content: string;
}

export interface Page {
  id: string;
  title: string;
  blocks: Block[];
}

// ==========================================
// 2. CONFIG & DEFAULTS
// ==========================================
const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api";

const defaultSeed: Page[] = [
  {
    id: crypto.randomUUID(),
    title: "Introduction to Calculus",
    blocks: [
      { id: crypto.randomUUID(), type: "text", content: "Welcome to the Next.js Math Editor." },
      { id: crypto.randomUUID(), type: "equation", content: "f(x)=x^2" },
    ],
  },
];

// ==========================================
// 3. MAIN COMPONENT
// ==========================================
export default function Home() {
  // Added TypeScript generics <Type> to state variables
  const [pages, setPages] = useState<Page[]>([]);
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const [previewMode, setPreviewMode] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");
  const [viewRole, setViewRole] = useState<"teacher" | "student">("teacher");

  const isTeacher = viewRole === "teacher";
  const activePage = useMemo(() => pages.find((p) => p.id === activePageId), [pages, activePageId]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/pages`);
        if (!res.ok) throw new Error("load failed");
        const data = await res.json();
        const list: Page[] = Array.isArray(data) ? data : data.data || [];
        const seeded = list.length ? list : defaultSeed;
        setPages(seeded);
        setActivePageId(seeded[0].id);
      } catch {
        setPages(defaultSeed);
        setActivePageId(defaultSeed[0].id);
        setMessage("API unreachable, local seed loaded.");
      }
    })();
  }, []);

  const persist = async (nextPages: Page[]) => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/pages/bulk-upsert`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pages: nextPages }),
      });
      if (!res.ok) throw new Error();
      setMessage("Saved to database.");
    } catch {
      setMessage("Save failed. Configure Laravel routes/CORS.");
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(""), 3000);
    }
  };

  const updatePages = (fn: (prev: Page[]) => Page[], autosave: boolean = false) => {
    setPages((prev) => {
      const next = fn(prev);
      if (autosave && isTeacher) persist(next);
      return next;
    });
  };

  const addPage = () => {
    if (!isTeacher) return;
    const p: Page = { id: crypto.randomUUID(), title: "New Chapter", blocks: [] };
    updatePages((prev) => [...prev, p], true);
    setActivePageId(p.id);
  };

  const updateActivePage = (nextPage: Page) => {
    if (!isTeacher) return;
    updatePages((prev) => prev.map((p) => (p.id === nextPage.id ? nextPage : p)), true);
  };

  const addBlock = (type: BlockType) => {
    if (!isTeacher || !activePage) return;
    updateActivePage({
      ...activePage,
      blocks: [...activePage.blocks, { id: crypto.randomUUID(), type, content: "" }],
    });
  };

  if (!activePage) return <div className="p-12 text-2xl font-bold animate-pulse">Loading Platform...</div>;

  return (
    <div className="flex min-h-screen bg-pink-50 text-gray-900 font-sans">
      <PageSidebar 
        pages={pages} 
        activePageId={activePageId} 
        onSelectPage={setActivePageId} 
        onAddPage={addPage} 
      />
      
      <main className="flex-1 p-6 md:p-12 max-w-5xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
          
          <div className="flex flex-wrap gap-2">
            {isTeacher && (["text", "equation", "html", "video", "slide"] as BlockType[]).map((t) => (
              <button
                key={t}
                onClick={() => addBlock(t)}
                className="px-4 py-2 bg-white text-black font-black uppercase text-sm tracking-wider border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all"
              >
                + {t}
              </button>
            ))}
          </div>

          <div className="flex gap-4 items-center bg-white p-2 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <select
              className="bg-transparent font-bold outline-none cursor-pointer"
              value={viewRole}
              onChange={(e) => setViewRole(e.target.value as "teacher" | "student")}
            >
              <option value="teacher">Teacher View</option>
              <option value="student">Student View</option>
            </select>
            <div className="w-0.5 h-6 bg-black"></div>
            <button 
              className="font-bold text-pink-600 hover:text-pink-800"
              onClick={() => setPreviewMode((v) => !v)}
            >
              {previewMode ? "Edit Mode" : "Preview Mode"}
            </button>
          </div>
        </header>

        <input
          value={activePage.title}
          onChange={(e) => updateActivePage({ ...activePage, title: e.target.value })}
          className="w-full text-4xl font-black bg-transparent outline-none mb-6 border-b-4 border-transparent focus:border-cyan-400 py-2 transition-colors"
          placeholder="Untitled Chapter"
          disabled={!isTeacher}
        />

        <section className="flex items-center gap-4 mb-8 h-10">
          {isTeacher && (
            <button 
              className="px-6 py-2 bg-cyan-400 text-black font-black uppercase border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-50 transition-all"
              disabled={saving} 
              onClick={() => persist(pages)}
            >
              {saving ? "Saving..." : "Save to DB"}
            </button>
          )}
          {!isTeacher && <span className="bg-yellow-200 px-3 py-1 font-bold border-2 border-black">Student mode is read-only.</span>}
          {message && <span className="font-bold text-pink-600">{message}</span>}
        </section>

        {previewMode || !isTeacher ? (
          <PreviewPane blocks={activePage.blocks} />
        ) : (
          <section className="flex flex-col gap-6 pb-32">
            {activePage.blocks.map((block) => (
              <BlockEditor
                key={block.id}
                block={block}
                onDelete={(id) => updateActivePage({ ...activePage, blocks: activePage.blocks.filter((b) => b.id !== id) })}
                onUpdate={(id, content) => updateActivePage({ ...activePage, blocks: activePage.blocks.map((b) => b.id === id ? { ...b, content } : b) })}
              />
            ))}
          </section>
        )}
      </main>
    </div>
  );
}