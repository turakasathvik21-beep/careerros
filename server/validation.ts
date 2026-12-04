export function sanitizeText(value: unknown, maxLength = 400, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, " ").trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, maxLength);
}

export function sanitizeStringArray(
  value: unknown,
  maxItems = 12,
  maxItemLength = 100
): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => sanitizeText(item, maxItemLength))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => sanitizeText(item, maxItemLength))
      .filter(Boolean)
      .slice(0, maxItems);
  }
  return [];
}

export function clampHours(
  value: unknown,
  min = 1,
  max = 40,
  fallback = 10
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num * 10) / 10));
}

export function safeJsonParse<T>(rawText: string | undefined, fallback: T): T {
  if (!rawText || typeof rawText !== "string") return fallback;
  try {
    return JSON.parse(rawText.trim()) as T;
  } catch {
    return fallback;
  }
}

export function isSafeExternalUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
