export type TranscriptMessage = {
  role: "assistant" | "user";
  text: string;
  startMs?: number;
  endMs?: number;
};

function mapRole(raw: string): TranscriptMessage["role"] | null {
  const role = raw.trim().toLowerCase();
  if (role === "assistant" || role === "agent") return "assistant";
  if (role === "user" || role === "patient") return "user";
  return null;
}

function isTechnicalPayload(text: string): boolean {
  const trimmed = text.trim();
  if (!(trimmed.startsWith("{") || trimmed.startsWith("["))) return false;
  try {
    const parsed: unknown = JSON.parse(trimmed);
    if (Array.isArray(parsed)) return true;
    if (!parsed || typeof parsed !== "object") return false;
    const keys = Object.keys(parsed as Record<string, unknown>);
    return keys.some((key) =>
      [
        "name",
        "arguments",
        "tool_calls",
        "function",
        "call_id",
        "tool_call_id",
        "type",
      ].includes(key)
    );
  } catch {
    return false;
  }
}

function normalizeItem(item: unknown): TranscriptMessage | null {
  if (!item || typeof item !== "object") return null;
  const row = item as {
    role?: unknown;
    text?: unknown;
    content?: unknown;
    startMs?: unknown; endMs?: unknown; start_ms?: unknown; end_ms?: unknown;
  };

  if (typeof row.role !== "string") return null;
  const role = mapRole(row.role);
  if (!role) return null;

  const rawText =
    typeof row.text === "string"
      ? row.text
      : typeof row.content === "string"
        ? row.content
        : "";
  const text = rawText.trim();
  if (!text || isTechnicalPayload(text)) return null;

  const start=row.startMs??row.start_ms,end=row.endMs??row.end_ms;
  const timed=Number.isFinite(start)&&Number.isFinite(end)&&Number(start)>=0&&Number(end)>Number(start);
  return { role, text, ...(timed?{startMs:Number(start),endMs:Number(end)}:{}) };
}

function parseRawArray(raw: unknown): unknown[] | null {
  if (Array.isArray(raw)) return raw;

  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      const parsed: unknown = JSON.parse(trimmed);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Normalise public.calls.transcript (JSONB ou chaîne JSON) vers le format UI.
 * Formats supportés : assistant/user (agentvoccc), patient/agent (LiveKit).
 */
export function normalizeTranscript(raw: unknown): TranscriptMessage[] {
  const items = parseRawArray(raw);
  if (!items) return [];

  const messages: TranscriptMessage[] = [];
  for (const item of items) {
    const message = normalizeItem(item);
    if (message) messages.push(message);
  }
  return messages;
}

export function transcriptSpeakerLabel(
  role: TranscriptMessage["role"]
): "Léa" | "Patient" {
  return role === "assistant" ? "Léa" : "Patient";
}
