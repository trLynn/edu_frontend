'use client';

export default function PageSidebar({ pages, activePageId, onSelectPage, onAddPage }) {
  return (
    <aside className="w-64 bg-white border-r-4 border-black flex flex-col h-screen sticky top-0 shrink-0 hidden md:flex">
      <div className="p-4 border-b-4 border-black bg-cyan-400">
        <h2 className="font-black uppercase tracking-wider">Chapters</h2>
      </div>
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
        {pages.map(page => (
          <button
            key={page.id}
            onClick={() => onSelectPage(page.id)}
            className={`p-3 text-left font-bold border-2 transition-all ${
              activePageId === page.id 
                ? 'bg-pink-500 text-white border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] -translate-y-1' 
                : 'bg-white text-black border-transparent hover:border-black'
            }`}
          >
            {page.title || 'Untitled Chapter'}
          </button>
        ))}
      </div>
      <div className="p-4 border-t-4 border-black">
        <button 
          onClick={onAddPage}
          className="w-full py-3 bg-yellow-400 text-black font-black uppercase border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-y-0 active:shadow-none transition-all"
        >
          + Add Chapter
        </button>
      </div>
    </aside>
  );
}