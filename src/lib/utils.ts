import { db } from "./db";

// Characters to use for 5-length unique ID (unambiguous uppercase alphanumeric, avoiding O/0, I/1 confusion)
const CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export async function generateUniqueId(): Promise<string> {
  let attempts = 0;
  while (attempts < 1000) {
    let id = "";
    for (let i = 0; i < 5; i++) {
      const idx = Math.floor(Math.random() * CHARS.length);
      id += CHARS[idx];
    }
    if (!(await db.idExists(id))) {
      return id;
    }
    attempts++;
  }
  // Fallback random 5 chars
  return Math.random().toString(36).substring(2, 7).toUpperCase();
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}
