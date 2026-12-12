export async function streamChat({ message, sessionId, signal, onDelta,onSources,onTool }) {
  const res = await fetch('/chat/stream', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId }),
    signal,
  });

  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.error) msg = data.error;
    } catch {
      // JSON না হলে ডিফল্ট বার্তা
    }
    throw new Error(msg);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let newSessionId = sessionId;
    let cited = null;

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split('\n\n');
    buffer = events.pop();

    for (const ev of events) {
      if (!ev.startsWith('data:')) continue;
      const data = JSON.parse(ev.slice(5).trim());
      if (data.delta) onDelta(data.delta);
      if (data.sources && onSources) onSources(data.sources);
      if (data.tool && onTool) onTool(data.tool);
      if (data.sessionId) newSessionId = data.sessionId;
      if (data.done) cited = data.cited ?? [];
      if (data.error) throw new Error(data.error);
    }
  }

   return { sessionId: newSessionId, cited };
}