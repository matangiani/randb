import { connect, type Connection } from "@tursodatabase/serverless";
import fs from "fs";
import path from "path";

export interface Entry {
  id: string;
  candidate_id: string;
  name: string;
  father_name: string;
  post_applied_for: string;
  department: string;
  application_no: string;
  hall_ticket_no: string;
  date_of_application: string;
  examination: string;
  category: string;
  photo: string; // Base64 compressed image data URI
  created_at: string;
  updated_at: string;
}

export interface AppSetting {
  key: string;
  value: string;
}

interface StoreSchema {
  entries: Entry[];
  settings: Record<string, string>;
}

// Turso configuration
const tursoUrl = process.env.TURSO_DATABASE_URL;
const tursoAuthToken = process.env.TURSO_AUTH_TOKEN;

let tursoConn: Connection | null = null;
let tursoInitialized = false;

function getTurso(): Connection | null {
  if (!tursoUrl) return null;
  if (!tursoConn) {
    try {
      tursoConn = connect({
        url: tursoUrl,
        authToken: tursoAuthToken,
      });
    } catch (e) {
      console.error("Turso connection error:", e);
    }
  }
  return tursoConn;
}

async function ensureTursoSchema(conn: Connection) {
  if (tursoInitialized) return;
  try {
    try {
      const tableInfo = (await conn.all("PRAGMA table_info(entries)")) as { name: string }[];
      const cols = Array.isArray(tableInfo) ? tableInfo.map((c) => c.name) : [];
      if (cols.length > 0 && !cols.includes("father_name")) {
        // Table exists with old schema, drop it to migrate to new schema and clear old data
        await conn.exec("DROP TABLE entries;");
      } else if (cols.length > 0 && !cols.includes("candidate_id")) {
        await conn.exec("ALTER TABLE entries ADD COLUMN candidate_id TEXT NOT NULL DEFAULT '';");
      }
    } catch {}

    await conn.exec(`
      CREATE TABLE IF NOT EXISTS entries (
        id TEXT PRIMARY KEY,
        candidate_id TEXT NOT NULL DEFAULT '',
        name TEXT NOT NULL,
        father_name TEXT NOT NULL DEFAULT '',
        post_applied_for TEXT NOT NULL DEFAULT '',
        department TEXT NOT NULL DEFAULT '',
        application_no TEXT NOT NULL DEFAULT '',
        hall_ticket_no TEXT NOT NULL DEFAULT '',
        date_of_application TEXT NOT NULL DEFAULT '',
        examination TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT '',
        photo TEXT NOT NULL DEFAULT '',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
    tursoInitialized = true;
  } catch (err) {
    console.error("Error creating Turso tables:", err);
  }
}

// Local fallback store
const isServerless = Boolean(
  process.env.VERCEL ||
  process.env.AWS_LAMBDA_FUNCTION_NAME ||
  process.env.LAMBDA_TASK_ROOT
);

const DATA_DIR = isServerless ? path.join("/tmp", "randb_data") : path.join(process.cwd(), "data");
const JSON_STORE_FILE = path.join(DATA_DIR, "randb_store.json");
const SEED_FILE = path.join(process.cwd(), "src", "data", "seed.json");

let memoryStore: StoreSchema = {
  entries: [],
  settings: { normal_user_enabled: "true" },
};

function readLocalStore(): StoreSchema {
  try {
    if (fs.existsSync(JSON_STORE_FILE)) {
      const content = fs.readFileSync(JSON_STORE_FILE, "utf-8");
      const parsed = JSON.parse(content);
      const store = {
        entries: Array.isArray(parsed.entries) ? parsed.entries : [],
        settings: parsed.settings || { normal_user_enabled: "true" },
      };
      memoryStore = store;
      return store;
    }
    if (fs.existsSync(SEED_FILE)) {
      const content = fs.readFileSync(SEED_FILE, "utf-8");
      const parsed = JSON.parse(content);
      return {
        entries: Array.isArray(parsed.entries) ? parsed.entries : [],
        settings: parsed.settings || { normal_user_enabled: "true" },
      };
    }
  } catch {}
  return memoryStore;
}

function writeLocalStore(store: StoreSchema) {
  memoryStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(JSON_STORE_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {}
}

export const db = {
  async isNormalUserEnabled(): Promise<boolean> {
    const turso = getTurso();
    if (turso) {
      try {
        await ensureTursoSchema(turso);
        const row = (await turso.get(
          "SELECT value FROM settings WHERE key = ?",
          "normal_user_enabled"
        )) as { value: string } | undefined;
        return row ? row.value !== "false" : true;
      } catch (e) {
        console.error("Turso error in isNormalUserEnabled:", e);
      }
    }

    const local = readLocalStore();
    return local.settings.normal_user_enabled !== "false";
  },

  async setNormalUserEnabled(enabled: boolean): Promise<void> {
    const val = enabled ? "true" : "false";
    const turso = getTurso();
    if (turso) {
      try {
        await ensureTursoSchema(turso);
        await turso.run(
          "INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)",
          "normal_user_enabled",
          val
        );
      } catch (e) {
        console.error("Turso error in setNormalUserEnabled:", e);
      }
    }

    const local = readLocalStore();
    local.settings.normal_user_enabled = val;
    writeLocalStore(local);
  },

  async getEntries(
    page = 1,
    limit = 10,
    search = ""
  ): Promise<{
    entries: { id: string; candidate_id: string; name: string; post_applied_for: string; application_no: string }[];
    total: number;
    totalPages: number;
    currentPage: number;
  }> {
    const q = search.trim().toLowerCase();
    const offset = (page - 1) * limit;

    const turso = getTurso();
    if (turso) {
      try {
        await ensureTursoSchema(turso);
        let countSql = "SELECT COUNT(*) as count FROM entries";
        let listSql = "SELECT id, candidate_id, name, post_applied_for, application_no FROM entries";
        const params: any[] = [];

        if (q) {
          countSql += " WHERE LOWER(candidate_id) LIKE ? OR LOWER(id) LIKE ? OR LOWER(name) LIKE ? OR LOWER(post_applied_for) LIKE ? OR LOWER(application_no) LIKE ? OR LOWER(hall_ticket_no) LIKE ?";
          listSql += " WHERE LOWER(candidate_id) LIKE ? OR LOWER(id) LIKE ? OR LOWER(name) LIKE ? OR LOWER(post_applied_for) LIKE ? OR LOWER(application_no) LIKE ? OR LOWER(hall_ticket_no) LIKE ?";
          params.push(`%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`, `%${q}%`);
        }

        listSql += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
        const listParams = [...params, limit, offset];

        const countRow = (await turso.get(countSql, ...params)) as { count: number } | undefined;
        const total = countRow ? Number(countRow.count) : 0;
        const rows = (await turso.all(listSql, ...listParams)) as { id: string; candidate_id: string; name: string; post_applied_for: string; application_no: string }[];

        return {
          entries: rows || [],
          total,
          totalPages: Math.ceil(total / limit) || 1,
          currentPage: page,
        };
      } catch (e) {
        console.error("Turso error in getEntries:", e);
      }
    }

    // Local fallback
    const local = readLocalStore();
    let filtered = [...local.entries];
    if (q) {
      filtered = filtered.filter(
        (e) =>
          (e.candidate_id && e.candidate_id.toLowerCase().includes(q)) ||
          (e.id && e.id.toLowerCase().includes(q)) ||
          (e.name && e.name.toLowerCase().includes(q)) ||
          (e.post_applied_for && e.post_applied_for.toLowerCase().includes(q)) ||
          (e.application_no && e.application_no.toLowerCase().includes(q)) ||
          (e.hall_ticket_no && e.hall_ticket_no.toLowerCase().includes(q))
      );
    }
    filtered.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const total = filtered.length;
    const paginated = filtered.slice(offset, offset + limit).map((e) => ({
      id: e.id,
      candidate_id: e.candidate_id || "",
      name: e.name,
      post_applied_for: e.post_applied_for || "",
      application_no: e.application_no || "",
    }));

    return {
      entries: paginated,
      total,
      totalPages: Math.ceil(total / limit) || 1,
      currentPage: page,
    };
  },

  async getEntryById(id: string): Promise<Entry | null> {
    if (!id) return null;
    const turso = getTurso();
    if (turso) {
      try {
        await ensureTursoSchema(turso);
        const row = (await turso.get(
          "SELECT * FROM entries WHERE LOWER(id) = LOWER(?)",
          id.trim()
        )) as Entry | undefined;
        if (row) return row;
      } catch (e) {
        console.error("Turso error in getEntryById:", e);
      }
    }

    const local = readLocalStore();
    const item = local.entries.find((e) => e.id.toLowerCase() === id.toLowerCase());
    return item || null;
  },

  async createEntry(data: Omit<Entry, "created_at" | "updated_at">): Promise<Entry> {
    const now = new Date().toISOString();
    const entry: Entry = {
      ...data,
      created_at: now,
      updated_at: now,
    };

    const turso = getTurso();
    if (turso) {
      try {
        await ensureTursoSchema(turso);
        await turso.run(
          `INSERT OR REPLACE INTO entries (
            id, candidate_id, name, father_name, post_applied_for, department, application_no,
            hall_ticket_no, date_of_application, examination, category, photo,
            created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          entry.id,
          entry.candidate_id,
          entry.name,
          entry.father_name,
          entry.post_applied_for,
          entry.department,
          entry.application_no,
          entry.hall_ticket_no,
          entry.date_of_application,
          entry.examination,
          entry.category,
          entry.photo,
          entry.created_at,
          entry.updated_at
        );
      } catch (e) {
        console.error("Turso error in createEntry:", e);
      }
    }

    const local = readLocalStore();
    local.entries = local.entries.filter((e) => e.id !== entry.id);
    local.entries.unshift(entry);
    writeLocalStore(local);

    return entry;
  },

  async updateEntry(
    id: string,
    data: Partial<Omit<Entry, "id" | "created_at">>
  ): Promise<Entry | null> {
    const existing = await this.getEntryById(id);
    if (!existing) return null;

    const updated: Entry = {
      ...existing,
      ...data,
      updated_at: new Date().toISOString(),
    };

    const turso = getTurso();
    if (turso) {
      try {
        await ensureTursoSchema(turso);
        await turso.run(
          `UPDATE entries SET
             candidate_id = ?, name = ?, father_name = ?, post_applied_for = ?, department = ?,
             application_no = ?, hall_ticket_no = ?, date_of_application = ?,
             examination = ?, category = ?, photo = ?, updated_at = ?
           WHERE LOWER(id) = LOWER(?)`,
          updated.candidate_id,
          updated.name,
          updated.father_name,
          updated.post_applied_for,
          updated.department,
          updated.application_no,
          updated.hall_ticket_no,
          updated.date_of_application,
          updated.examination,
          updated.category,
          updated.photo,
          updated.updated_at,
          id.trim()
        );
      } catch (e) {
        console.error("Turso error in updateEntry:", e);
      }
    }

    const local = readLocalStore();
    const index = local.entries.findIndex((e) => e.id.toLowerCase() === id.toLowerCase());
    if (index !== -1) {
      local.entries[index] = updated;
      writeLocalStore(local);
    }

    return updated;
  },

  async clearAllEntries(): Promise<void> {
    const turso = getTurso();
    if (turso) {
      try {
        await ensureTursoSchema(turso);
        await turso.run("DELETE FROM entries");
      } catch (e) {
        console.error("Turso error in clearAllEntries:", e);
      }
    }
    const local = readLocalStore();
    local.entries = [];
    writeLocalStore(local);
  },

  async idExists(id: string): Promise<boolean> {
    const entry = await this.getEntryById(id);
    return Boolean(entry);
  },

  async deleteEntry(id: string): Promise<boolean> {
    if (!id) return false;
    let deleted = false;

    const turso = getTurso();
    if (turso) {
      try {
        await ensureTursoSchema(turso);
        await turso.run(
          "DELETE FROM entries WHERE LOWER(id) = LOWER(?)",
          id.trim()
        );
        deleted = true;
      } catch (e) {
        console.error("Turso error in deleteEntry:", e);
      }
    }

    const local = readLocalStore();
    const prevLen = local.entries.length;
    local.entries = local.entries.filter((e) => e.id.toLowerCase() !== id.toLowerCase());
    if (local.entries.length < prevLen) {
      deleted = true;
    }
    writeLocalStore(local);

    return deleted;
  },
};
