'use client';

import MathEquationBlock from "./MathEquationBlock";
import type { Block } from "../page"; // page.tsx မှ Block type ကို လှမ်းယူပါမည်

// Props များ၏ Data Type များကို သတ်မှတ်ခြင်း
interface BlockEditorProps {
  block: Block;
  onUpdate: (id: string, content: string) => void;
  onDelete: (id: string) => void;
}

export default function BlockEditor({ block, onUpdate, onDelete }: BlockEditorProps) {
  return (
    <div className="border-4 border-black bg-white p-4 mb-4 relative group shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
      <div className="flex justify-between items-center mb-4 pb-2 border-b-2 border-gray-200">
        <strong className="uppercase font-black text-pink-600 tracking-wider">
          {block.type} BLOCK
        </strong>
        <button 
          onClick={() => onDelete(block.id)}
          className="px-3 py-1 bg-red-500 text-white font-bold border-2 border-black hover:-translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 active:shadow-none transition-all"
        >
          Delete
        </button>
      </div>

      {block.type === 'text' && (
        <textarea 
          className="w-full min-h-[100px] p-3 border-2 border-gray-300 outline-none focus:border-cyan-400"
          value={block.content} 
          onChange={(e) => onUpdate(block.id, e.target.value)} 
          placeholder="Type your text here..." 
        />
      )}

      {block.type === 'equation' && (
        <MathEquationBlock 
          value={block.content} 
          onChange={(val: string) => onUpdate(block.id, val)} 
        />
      )}

      {block.type === 'html' && (
        <textarea 
          className="w-full min-h-[100px] p-3 border-2 border-gray-300 font-mono text-sm bg-gray-50 outline-none focus:border-cyan-400"
          value={block.content} 
          onChange={(e) => onUpdate(block.id, e.target.value)} 
          placeholder="Write HTML/CSS/JS..." 
        />
      )}

      {['video', 'slide'].includes(block.type) && (
        <input 
          className="w-full p-3 border-2 border-gray-300 outline-none focus:border-cyan-400"
          value={block.content} 
          onChange={(e) => onUpdate(block.id, e.target.value)} 
          placeholder="Paste embed URL here..." 
        />
      )}
    </div>
  );
}