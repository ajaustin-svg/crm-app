const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const app = express();
const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

app.use(cors());
app.use(bodyParser.json());

// COMPANIES
app.get('/api/companies', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM companies ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/companies', async (req, res) => {
  const { name, industry, website, phone, address, city, state, zip_code } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO companies (name, industry, website, phone, address, city, state, zip_code) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [name, industry, website, phone, address, city, state, zip_code]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/companies/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM companies WHERE id = $1', [req.params.id]);
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/companies/:id', async (req, res) => {
  const { name, industry, website, phone, address, city, state, zip_code } = req.body;
  try {
    const result = await pool.query(
      'UPDATE companies SET name=$1, industry=$2, website=$3, phone=$4, address=$5, city=$6, state=$7, zip_code=$8, updated_at=CURRENT_TIMESTAMP WHERE id=$9 RETURNING *',
      [name, industry, website, phone, address, city, state, zip_code, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/companies/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM companies WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CONTACTS
app.get('/api/contacts', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT c.*, comp.name as company_name FROM contacts c LEFT JOIN companies comp ON c.company_id = comp.id ORDER BY c.created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/contacts', async (req, res) => {
  const { company_id, first_name, last_name, email, phone, title, department } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO contacts (company_id, first_name, last_name, email, phone, title, department) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [company_id, first_name, last_name, email, phone, title, department]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/contacts/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM contacts WHERE id = $1', [req.params.id]);
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/contacts/:id', async (req, res) => {
  const { company_id, first_name, last_name, email, phone, title, department } = req.body;
  try {
    const result = await pool.query(
      'UPDATE contacts SET company_id=$1, first_name=$2, last_name=$3, email=$4, phone=$5, title=$6, department=$7, updated_at=CURRENT_TIMESTAMP WHERE id=$8 RETURNING *',
      [company_id, first_name, last_name, email, phone, title, department, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/contacts/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM contacts WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DEALS
app.get('/api/deals', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT d.*, c.name as company_name, co.first_name, co.last_name FROM deals d LEFT JOIN companies c ON d.company_id = c.id LEFT JOIN contacts co ON d.contact_id = co.id ORDER BY d.created_at DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/deals', async (req, res) => {
  const { company_id, contact_id, title, description, amount, stage, probability, expected_close_date } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO deals (company_id, contact_id, title, description, amount, stage, probability, expected_close_date) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [company_id, contact_id, title, description, amount, stage || 'prospect', probability || 0, expected_close_date]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/deals/:id', async (req, res) => {
  const { company_id, contact_id, title, description, amount, stage, probability, expected_close_date } = req.body;
  try {
    const result = await pool.query(
      'UPDATE deals SET company_id=$1, contact_id=$2, title=$3, description=$4, amount=$5, stage=$6, probability=$7, expected_close_date=$8, updated_at=CURRENT_TIMESTAMP WHERE id=$9 RETURNING *',
      [company_id, contact_id, title, description, amount, stage, probability, expected_close_date, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/deals/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM deals WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TASKS
app.get('/api/tasks', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tasks ORDER BY due_date ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tasks', async (req, res) => {
  const { deal_id, contact_id, company_id, title, description, due_date, status, priority, assigned_to } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO tasks (deal_id, contact_id, company_id, title, description, due_date, status, priority, assigned_to) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *',
      [deal_id, contact_id, company_id, title, description, due_date, status || 'open', priority || 'medium', assigned_to]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/tasks/:id', async (req, res) => {
  const { deal_id, contact_id, company_id, title, description, due_date, status, priority, assigned_to } = req.body;
  try {
    const result = await pool.query(
      'UPDATE tasks SET deal_id=$1, contact_id=$2, company_id=$3, title=$4, description=$5, due_date=$6, status=$7, priority=$8, assigned_to=$9, updated_at=CURRENT_TIMESTAMP WHERE id=$10 RETURNING *',
      [deal_id, contact_id, company_id, title, description, due_date, status, priority, assigned_to, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM tasks WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ACTIVITIES
app.get('/api/activities', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM activities ORDER BY activity_date DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/activities', async (req, res) => {
  const { deal_id, contact_id, company_id, type, title, description, activity_date } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO activities (deal_id, contact_id, company_id, type, title, description, activity_date) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [deal_id, contact_id, company_id, type, title, description, activity_date]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ANALYTICS
app.get('/api/analytics/deals', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        stage,
        COUNT(*) as count,
        SUM(amount) as total_value,
        AVG(probability) as avg_probability
      FROM deals
      GROUP BY stage
      ORDER BY count DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/analytics/summary', async (req, res) => {
  try {
    const companies = await pool.query('SELECT COUNT(*) FROM companies');
    const contacts = await pool.query('SELECT COUNT(*) FROM contacts');
    const deals = await pool.query('SELECT COUNT(*) as count, SUM(amount) as total FROM deals');
    const tasks = await pool.query('SELECT COUNT(*) FROM tasks WHERE status = $1', ['open']);

    res.json({
      total_companies: parseInt(companies.rows[0].count),
      total_contacts: parseInt(contacts.rows[0].count),
      total_deals: parseInt(deals.rows[0].count),
      pipeline_value: deals.rows[0].total || 0,
      open_tasks: parseInt(tasks.rows[0].count)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`CRM Backend running on port ${PORT}`);
});
