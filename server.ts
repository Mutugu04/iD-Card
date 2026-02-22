import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("freedom_radio.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS employees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL,
    department TEXT NOT NULL,
    photo_url TEXT,
    issue_date TEXT DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'active'
  )
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/employees", (req, res) => {
    try {
      const employees = db.prepare("SELECT * FROM employees ORDER BY id DESC").all();
      res.json(employees);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch employees" });
    }
  });

  app.post("/api/employees", (req, res) => {
    const { employee_id, full_name, role, department, photo_url } = req.body;
    try {
      const info = db.prepare(`
        INSERT INTO employees (employee_id, full_name, role, department, photo_url)
        VALUES (?, ?, ?, ?, ?)
      `).run(employee_id, full_name, role, department, photo_url);
      res.json({ id: info.lastInsertRowid });
    } catch (error: any) {
      if (error.code === 'SQLITE_CONSTRAINT') {
        res.status(400).json({ error: "Employee ID already exists" });
      } else {
        res.status(500).json({ error: "Failed to create employee" });
      }
    }
  });

  app.put("/api/employees/:id", (req, res) => {
    const { id } = req.params;
    const { full_name, role, department, photo_url, status } = req.body;
    try {
      db.prepare(`
        UPDATE employees 
        SET full_name = ?, role = ?, department = ?, photo_url = ?, status = ?
        WHERE id = ?
      `).run(full_name, role, department, photo_url, status, id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update employee" });
    }
  });

  app.delete("/api/employees/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM employees WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete employee" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
