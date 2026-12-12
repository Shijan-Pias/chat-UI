import { useEffect, useRef } from 'react';
import Message from './Message.jsx';

export default function ChatWindow({ messages, error }) {
  const containerRef = useRef(null);
  const bottomRef = useRef(null);
  const stickRef = useRef(true);

  const onScroll = () => {
    const el = containerRef.current;
    stickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  };

  useEffect(() => {
    if (stickRef.current) {
      bottomRef.current?.scrollIntoView({ block: 'end' });
    }
  }, [messages]);

  return (
    <div ref={containerRef} onScroll={onScroll} className="flex-1 overflow-y-auto px-3 py-4">
      <div className="mx-auto flex max-w-2xl flex-col gap-3">
        {messages.map((m) => (
          <Message key={m.id} role={m.role} content={m.content} pending={m.pending} sources={m.sources} cited={m.cited} tools={m.tools} />
        ))}

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            কিছু সমস্যা হয়েছে: {error}। আবার চেষ্টা করুন।
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}