'use client';

function extractYouTubeId(url = '') {
  const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

export default function PreviewPane({ blocks }) {
  return (
    <section className="bg-white border-4 border-black p-8 min-h-[500px] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
      {blocks.map((block) => {
        if (block.type === 'text') {
            return <p key={block.id} className="mb-4 text-lg leading-relaxed">{block.content}</p>;
        }
        
        if (block.type === 'equation') {
          return (
            <div key={block.id} className="flex justify-center my-6 py-4 border-l-4 border-pink-500 bg-pink-50/50">
              <math-field read-only style={{ display: 'block', background: 'transparent', border: 'none', fontSize: '1.5rem' }}>
                {block.content}
              </math-field>
            </div>
          );
        }

        if (block.type === 'html') {
            return <iframe key={block.id} title={block.id} srcDoc={block.content} className="w-full min-h-[300px] border-2 border-gray-300 mb-4" />;
        }
        
        if (block.type === 'video') {
          const yt = extractYouTubeId(block.content);
          return yt ? (
            <iframe 
              key={block.id} 
              className="w-full aspect-video border-4 border-black mb-4" 
              src={`https://www.youtube.com/embed/${yt}`} 
              title={block.id} 
              allowFullScreen
            />
          ) : null;
        }

        if (block.type === 'slide') {
            return <iframe key={block.id} className="w-full aspect-video border-4 border-black mb-4" src={block.content} title={block.id} />;
        }
        
        return null;
      })}
    </section>
  );
}