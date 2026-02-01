import express from 'express';
import cors from 'cors';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, 'database.json');

app.use(cors());
app.use(express.json());

// Helper function to read database
async function readDB() {
  try {
    const data = await fs.readFile(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    // Initialize with default structure if file doesn't exist
    const defaultData = {
      employees: [],
      checkIns: [],
      leaves: []
    };
    await writeDB(defaultData);
    return defaultData;
  }
}

// Helper function to write database
async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

// Employees API
app.get('/api/employees', async (req, res) => {
  try {
    const db = await readDB();
    res.json(db.employees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/employees', async (req, res) => {
  try {
    const db = await readDB();
    const newEmployee = {
      id: Date.now().toString(),
      ...req.body,
      createdAt: new Date().toISOString()
    };
    db.employees.push(newEmployee);
    await writeDB(db);
    res.status(201).json(newEmployee);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/employees/:id', async (req, res) => {
  try {
    const db = await readDB();
    const index = db.employees.findIndex(e => e.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    db.employees[index] = { ...db.employees[index], ...req.body };
    await writeDB(db);
    res.json(db.employees[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/employees/:id', async (req, res) => {
  try {
    const db = await readDB();
    db.employees = db.employees.filter(e => e.id !== req.params.id);
    await writeDB(db);
    res.json({ message: 'Employee deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check-in/Check-out API
app.get('/api/checkins', async (req, res) => {
  try {
    const db = await readDB();
    const employeeId = req.query.employeeId;
    let checkIns = db.checkIns;
    if (employeeId) {
      checkIns = checkIns.filter(c => c.employeeId === employeeId);
    }
    res.json(checkIns);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/checkins', async (req, res) => {
  try {
    const db = await readDB();
    const checkIn = {
      id: Date.now().toString(),
      ...req.body,
      timestamp: new Date().toISOString()
    };
    db.checkIns.push(checkIn);
    await writeDB(db);
    res.status(201).json(checkIn);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Leaves API
app.get('/api/leaves', async (req, res) => {
  try {
    const db = await readDB();
    const employeeId = req.query.employeeId;
    let leaves = db.leaves;
    if (employeeId) {
      leaves = leaves.filter(l => l.employeeId === employeeId);
    }
    res.json(leaves);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/leaves', async (req, res) => {
  try {
    const db = await readDB();
    const leave = {
      id: Date.now().toString(),
      ...req.body,
      createdAt: new Date().toISOString(),
      status: req.body.status || 'pending'
    };
    db.leaves.push(leave);
    await writeDB(db);
    res.status(201).json(leave);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/leaves/:id', async (req, res) => {
  try {
    const db = await readDB();
    const index = db.leaves.findIndex(l => l.id === req.params.id);
    if (index === -1) {
      return res.status(404).json({ error: 'Leave not found' });
    }
    db.leaves[index] = { ...db.leaves[index], ...req.body };
    await writeDB(db);
    res.json(db.leaves[index]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/leaves/:id', async (req, res) => {
  try {
    const db = await readDB();
    db.leaves = db.leaves.filter(l => l.id !== req.params.id);
    await writeDB(db);
    res.json({ message: 'Leave deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
