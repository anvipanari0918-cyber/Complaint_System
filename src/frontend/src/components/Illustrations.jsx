// Minimal hand-drawn line illustrations (navy strokes, one tangerine accent each).
// Decorative only, so hidden from screen readers.

// An envelope with a letter rising out of it.
export function LetterSketch({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 220 180" fill="none" stroke="#172B46" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M58 92V28.5c0-2 1.6-3.6 3.6-3.4l92 1.5c1.9 0 3.4 1.6 3.4 3.5L156 92" />
      <path d="M74 46h62M74 58h68M74 70h48" strokeWidth="1.2" />
      <path d="M28 88.5c0-2.2 1.9-4 4.1-3.8L188 87c2 0 3.8 1.8 3.8 3.9l-1.2 70.5c0 2-1.8 3.7-3.9 3.6L31.5 163c-2 0-3.6-1.7-3.6-3.7Z" fill="#F7FAF8" />
      <path d="M29 90.5 108 134l82.5-42" />
      <path d="M31 160.5 88 122M188.5 161 130 123" strokeWidth="1.2" />
      <circle cx="109" cy="134" r="8" fill="#F79C5C" stroke="none" />
      <path d="M164 30c6-7 13-10 20-9M170 44c8-3 15-3 22 0M166 56c5 2 9 6 12 11" strokeWidth="1.2" />
    </svg>
  );
}

// Two speech bubbles in conversation: student and grievance cell.
export function ConversationSketch({ className = "" }) {
  return (
    <svg className={className} viewBox="0 0 240 170" fill="none" stroke="#172B46" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 30.5C22 22 28.5 16 37 16.3l92 1.4c8 .1 14.3 6.6 14.2 14.6l-.4 33c-.1 8-6.6 14.3-14.6 14.2L66 78.8 44 96l4.2-17.6-11.6-.2C28.5 78 22 71.5 22.1 63.5Z" fill="#F7FAF8" />
      <path d="M44 40h74M44 52h56" strokeWidth="1.2" />
      <path d="M96 92.8c.1-8 6.6-14.4 14.6-14.3l95 1.5c8 .1 14.4 6.7 14.3 14.7l-.5 30c-.1 8-6.7 14.4-14.7 14.3l-12-.2 4 17.2-21.2-17.5-65-1c-8-.1-14.4-6.7-14.3-14.7Z" fill="#D9EEF4" />
      <path d="M120 101l9.5 9.5 19-21" strokeWidth="2" stroke="#F79C5C" />
      <path d="M160 102h40M120 122h80" strokeWidth="1.2" />
    </svg>
  );
}
