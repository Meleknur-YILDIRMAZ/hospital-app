
const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.json());

// DB bağlantısı (Docker'da environment'dan gelecek)
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 5432),
  user: process.env.DB_USER || "user",
  password: process.env.DB_PASSWORD || "pass",
  database: process.env.DB_NAME || "hospital",
});

// health (DB de çalışıyor mu kontrol)
app.get("/health", async (req, res) => {
  try {
    const r = await pool.query("SELECT 1 as ok");
    res.json({ app: "ok", db: r.rows[0].ok });
  } catch (err) {
    res.status(500).json({ app: "ok", db: "fail", error: err.message });
  }
});

// --- PATIENTS ---

app.post("/patients", async (req, res) => {
  const { full_name, phone } = req.body || {};
  if (!full_name) return res.status(400).json({ error: "full_name zorunlu" });

  try {
    const r = await pool.query(
      "INSERT INTO patients (full_name, phone) VALUES ($1, $2) RETURNING *",
      [full_name, phone || null]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/patients", async (req, res) => {
  try {
    const r = await pool.query("SELECT * FROM patients ORDER BY id DESC");
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DOCTORS ---

app.post("/doctors", async (req, res) => {
  const { full_name, branch } = req.body || {};
  if (!full_name) return res.status(400).json({ error: "full_name zorunlu" });
  if (!branch) return res.status(400).json({ error: "branch zorunlu" });

  try {
    const r = await pool.query(
      "INSERT INTO doctors (full_name, branch) VALUES ($1, $2) RETURNING *",
      [full_name, branch]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/doctors", async (req, res) => {
  try {
    const r = await pool.query("SELECT * FROM doctors ORDER BY id DESC");
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- APPOINTMENTS ---
// appointment_time örnek: "2026-02-16T14:30:00"

app.post("/appointments", async (req, res) => {
  const { patient_id, doctor_id, appointment_time } = req.body || {};
  if (!patient_id) return res.status(400).json({ error: "patient_id zorunlu" });
  if (!doctor_id) return res.status(400).json({ error: "doctor_id zorunlu" });
  if (!appointment_time)
    return res.status(400).json({ error: "appointment_time zorunlu" });

  try {
    // aynı doktora aynı saatte çakışmayı engelleyelim
    const clash = await pool.query(
      `SELECT 1 FROM appointments
       WHERE doctor_id = $1 AND appointment_time = $2 AND status = 'ACTIVE'
       LIMIT 1`,
      [doctor_id, appointment_time]
    );
    if (clash.rowCount > 0) {
      return res.status(409).json({ error: "Bu saat dolu" });
    }

    const r = await pool.query(
      `INSERT INTO appointments (patient_id, doctor_id, appointment_time)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [patient_id, doctor_id, appointment_time]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/appointments", async (req, res) => {
  try {
    const r = await pool.query(
      `SELECT a.id, a.appointment_time, a.status,
              p.full_name as patient_name,
              d.full_name as doctor_name,
              d.branch as doctor_branch
       FROM appointments a
       JOIN patients p ON p.id = a.patient_id
       JOIN doctors d ON d.id = a.doctor_id
       ORDER BY a.appointment_time DESC`
    );
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/appointments/:id/cancel", async (req, res) => {
  const { id } = req.params;
  try {
    const r = await pool.query(
      "UPDATE appointments SET status='CANCELLED' WHERE id=$1 RETURNING *",
      [id]
    );
    if (r.rowCount === 0) return res.status(404).json({ error: "Bulunamadı" });
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(3000, () => {
  console.log("Server çalışıyor: http://localhost:3000");
});
