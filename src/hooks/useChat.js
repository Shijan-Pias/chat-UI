import { useCallback, useRef, useState } from 'react';
import { streamChat } from '../lib/streamChat.js';


let nextId = 1;
const makeId = () => nextId++;

export function useChat() {
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState(null);

  const sessionRef = useRef(localStorage.getItem('sessionId'));
  const abortRef = useRef(null);

  const send = useCallback(
    async (text) => {
      const clean = text.trim();
      if (!clean || isStreaming) return;

      setError(null);
      const assistantId = makeId();

      setMessages((m) => [
        ...m,
        { id: makeId(), role: 'user', content: clean },
        { id: assistantId, role: 'assistant', content: '', pending: true },
      ]);
      setIsStreaming(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const { sessionId ,cited } = await streamChat({
          message: clean,
          sessionId: sessionRef.current,
          signal: controller.signal,
          onDelta: (piece) =>
            setMessages((m) =>
              m.map((msg) =>
                msg.id === assistantId ? { ...msg, content: msg.content + piece } : msg
              )
            ),
                      onSources: (sources) =>
            setMessages((m) =>
              m.map((msg) => (msg.id === assistantId ? { ...msg, sources } : msg))
            ),
            
          onTool: (tool) =>
            setMessages((m) =>
              m.map((msg) =>
                msg.id === assistantId ? { ...msg, tools: [...(msg.tools ?? []), tool] } : msg
              )
            ),
        });
        
        if (cited) {
          setMessages((m) =>
            m.map((msg) => (msg.id === assistantId ? { ...msg, cited } : msg))
          );
        }
        if (sessionId) {
          sessionRef.current = sessionId;
          localStorage.setItem('sessionId', sessionId);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Something went wrong');
          setMessages((m) => m.filter((msg) => !(msg.id === assistantId && msg.content === '')));
        }
      } finally {
        setMessages((m) => m.map((msg) => (msg.id === assistantId ? { ...msg, pending: false } : msg)));
        setIsStreaming(false);
        abortRef.current = null;
      }
    },
    [isStreaming]
  );

  const stop = useCallback(() => abortRef.current?.abort(), []);

  return { messages, isStreaming, error, send, stop };
}