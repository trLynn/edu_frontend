// types.d.ts
import React from 'react';

declare global {
  namespace JSX {
    interface IntrinsicElements {
      'math-field': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        ref?: React.Ref<any>;
        placeholder?: string;
        style?: React.CSSProperties;
        class?: string;
      };
    }
  }
}