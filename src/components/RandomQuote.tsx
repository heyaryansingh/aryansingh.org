/**
 * RandomQuote.tsx
 *
 * Shows a random quote. Click (or Enter/Space) for the next one.
 * Quotes come from a shuffled deck, so none repeats until all have been shown.
 * The deck is remembered across page loads, so reloads keep going through it too.
 */

import { useState, useEffect } from 'react';
import quotesData from '../data/random-quotes.json';

interface Quote {
  text: string;
  author: string;
}

const quotes = quotesData.quotes as Quote[];
const KEY = 'quote-deck';

function shuffle(avoidFirst?: number): number[] {
  const a = quotes.map((_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  // don't show the same quote twice in a row across a reshuffle
  if (a.length > 1 && a[0] === avoidFirst) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

// Next quote index; advances and saves the deck. Reshuffles when it runs out
// or when the quote list has changed since the deck was saved.
function draw(): number {
  let deck: { order: number[]; pos: number } | null = null;
  try {
    deck = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {}
  if (!deck || deck.order?.length !== quotes.length || deck.pos >= quotes.length) {
    deck = { order: shuffle(deck?.order?.[deck.order.length - 1]), pos: 0 };
  }
  const idx = deck.order[deck.pos++];
  try {
    localStorage.setItem(KEY, JSON.stringify(deck));
  } catch {}
  return idx;
}

export default function RandomQuote() {
  const [idx, setIdx] = useState<number | null>(null);

  useEffect(() => {
    if (quotes.length > 0) setIdx(draw());
  }, []);

  if (idx === null) {
    return (
      <blockquote className="random-quote random-quote--loading">
        <span className="random-quote__skeleton" />
      </blockquote>
    );
  }

  const quote = quotes[idx];
  const next = () => setIdx(draw());

  return (
    // ponytail: width grows with length so long quotes run wider instead of taller
    <blockquote
      className="random-quote"
      role="button"
      tabIndex={0}
      title="Another quote"
      aria-label="Show another quote"
      onClick={next}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          next();
        }
      }}
      style={{ maxWidth: `${Math.min(48, Math.max(34, quote.text.length / 8))}ch` }}
    >
      <div key={idx} className="random-quote__body">
        <p className="random-quote__text">"{quote.text}"</p>
        <cite className="random-quote__author">
          - {quote.author}
          <span className="random-quote__hint" aria-hidden="true">↻ another</span>
        </cite>
      </div>

      <style>{`
        .random-quote {
          position: relative;
          padding: 0 0 0 1.5rem;
          margin: 0;
          border: none;
          cursor: pointer;
          outline: none;
          -webkit-tap-highlight-color: transparent;
        }

        /* Override global blockquote::before - add gap between line and text */
        .random-quote::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 2px;
          background: var(--color-section-accent, var(--color-accent-primary));
          transition: width 0.2s ease;
        }

        .random-quote:hover::before,
        .random-quote:focus-visible::before {
          width: 3px;
        }

        .random-quote:focus-visible {
          outline: 1px dashed var(--color-border, #333);
          outline-offset: 6px;
        }

        .random-quote__body {
          animation: quoteIn 0.4s ease;
        }

        .random-quote__text {
          font-family: var(--font-serif, 'EB Garamond', Georgia, serif);
          font-size: clamp(1rem, 2.5vw, 1.125rem);
          line-height: 1.6;
          color: var(--color-text-secondary, #9898A0);
          margin: 0 0 0.5rem 0;
          font-style: italic;
          text-align: left;
          text-wrap: pretty;
          transition: color 0.2s ease;
        }

        .random-quote:hover .random-quote__text {
          color: var(--color-text-primary, #E8E8EC);
        }

        .random-quote__author {
          display: block;
          font-size: clamp(0.75rem, 2vw, 0.875rem);
          color: var(--color-text-tertiary, #5A5A64);
          font-style: normal;
          text-align: left;
        }

        .random-quote__hint {
          margin-left: 0.75em;
          font-family: var(--font-mono, monospace);
          font-size: 0.85em;
          opacity: 0;
          transition: opacity 0.2s ease;
        }

        .random-quote:hover .random-quote__hint,
        .random-quote:focus-visible .random-quote__hint {
          opacity: 0.7;
        }

        @media (hover: none) {
          .random-quote__hint { opacity: 0.5; }
        }

        @keyframes quoteIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          .random-quote__body { animation: none; }
        }

        .random-quote__skeleton {
          display: block;
          height: 60px;
          background: linear-gradient(
            90deg,
            var(--color-bg-secondary, #111114) 0%,
            var(--color-bg-tertiary, #1A1A1E) 50%,
            var(--color-bg-secondary, #111114) 100%
          );
          border-radius: 4px;
          animation: shimmer 2s infinite;
        }

        @keyframes shimmer {
          0% { opacity: 0.5; }
          50% { opacity: 1; }
          100% { opacity: 0.5; }
        }
      `}</style>
    </blockquote>
  );
}
