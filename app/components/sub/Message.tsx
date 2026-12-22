'use client';
import { useState } from 'react';
import { CHAT } from '../../data/prints';

// Opens an Instagram chat with Kar Hong. A chat link can't carry any text, so the message to start from is copied first.
// event: what GoatCounter counts.
export function Message({ text, event, children }: { text: string; event: string; children: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    (window as { track?: (name: string) => void }).track?.(event);
    navigator.clipboard?.writeText(text).then(() => setCopied(true), () => {});
  };
  return (
    <div className="msg">
      <a className="pg-follow" href={CHAT} target="_blank" rel="noopener" onClick={copy}>{children}</a>
      <p role="status">{copied && 'Message copied. Paste it in the chat.'}</p>
    </div>
  );
}

// A detail that isn't decided yet
export const Todo = ({ children }: { children: React.ReactNode }) => <span className="todo">{children}</span>;
