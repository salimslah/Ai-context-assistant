import type { AiRequest, StreamChunk } from "../../shared/types";

export function streamAi(
  request: AiRequest,
  callbacks: {
    onChunk: (text: string) => void;
    onDone: () => void;
    onError: (message: string) => void;
  }
) {
  const port = chrome.runtime.connect({ name: "ai-stream" });
  port.onMessage.addListener((message: StreamChunk) => {
    if (message.id !== request.id) return;
    if (message.type === "chunk") callbacks.onChunk(message.text ?? "");
    if (message.type === "done") {
      callbacks.onDone();
      port.disconnect();
    }
    if (message.type === "error") {
      callbacks.onError(message.error ?? "AI request failed.");
      port.disconnect();
    }
  });
  port.postMessage(request);
  return () => port.disconnect();
}
