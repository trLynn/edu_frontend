'use client';

import { useEffect, useRef, useState } from 'react';

// (declare global အပိုင်းကို ဖျက်လိုက်ပါပြီ)

interface MathFieldElement extends HTMLElement {
  value: string;
  inlineShortcuts: Record<string, string>;
}

interface MathEquationBlockProps {
  value: string;
  onChange: (value: string) => void;
}

export default function MathEquationBlock({ value, onChange }: MathEquationBlockProps) {
  const ref = useRef<MathFieldElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('mathlive').then(() => {
        const tick = () => {
          if (window.customElements?.get('math-field')) {
            setLoaded(true);
          } else {
            setTimeout(tick, 150);
          }
        };
        tick();
      });
    }
  }, []);

  useEffect(() => {
    if (!loaded || !ref.current) return;
    if (ref.current.value !== value) {
        ref.current.value = value || '';
    }
  }, [loaded, value]);

  useEffect(() => {
    if (!loaded || !ref.current) return;
    const mf = ref.current;
    
    mf.inlineShortcuts = {
      ...mf.inlineShortcuts,
      root: '\\sqrt[#?]{#?}',
      sq: '\\sqrt{#?}',
      '^': '^{(#?)}',
    };

    const handler = (e: Event) => {
      const target = e.target as MathFieldElement;
      if (target) {
        onChange(target.value);
      }
    };

    mf.addEventListener('input', handler);
    return () => mf.removeEventListener('input', handler);
  }, [loaded, onChange]);

  if (!loaded) return <div className="p-4 text-pink-500 animate-pulse font-bold">Loading Math Editor...</div>;

  return (
    <div className="my-2">
      <math-field 
        ref={ref} 
        style={{ 
          width: '100%', 
          padding: '12px', 
          fontSize: '1.5rem', 
          background: 'white',
          border: '2px solid #ec4899', 
          borderRadius: '8px',
          color: 'black'
        }} 
        placeholder="Type equation here..." 
      />
    </div>
  );
}