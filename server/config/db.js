// MySQL and JSON-Fallback Database Configuration
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read configuration from env
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || 'your_mysql_password';
const DB_NAME = process.env.DB_NAME || 'blood_donor_db';
const PORT = process.env.PORT || 5000;

// Path to JSON fallback storage
const jsonDbPath = path.join(__dirname, '../data.json');

// Initial seed data for the fallback database
const initialData = {
  users: [
    {
      id: 1,
      name: 'System Administrator',
      email: 'admin@bloodbank.com',
      password: '$2a$10$UoWbX.NfS5D7ZJ1HshZzFOKS4kEqSIn.jK5pX2zK96gD1z6/m9zIe', // Hash of "Admin@123"
      role: 'admin',
      created_at: new Date().toISOString()
    }
  ],
  donors: [
    {
      id: 1,
      user_id: 1,
      name: 'John Doe',
      blood_group: 'O+',
      age: 29,
      phone: '555-0192',
      email: 'john.doe@example.com',
      address: '742 Evergreen Terrace, Springfield',
      last_donation_date: '2026-03-15',
      is_available: true,
      created_at: new Date().toISOString()
    },
    {
      id: 2,
      user_id: 1,
      name: 'Sarah Smith',
      blood_group: 'A-',
      age: 34,
      phone: '555-0143',
      email: 'sarah.smith@example.com',
      address: '123 Maple Street, Metropolis',
      last_donation_date: '2026-05-10',
      is_available: true,
      created_at: new Date().toISOString()
    }
  ],
  blood_requests: [
    {
      id: 1,
      requester_id: 1,
      patient_name: 'Robert Stark',
      blood_group: 'O+',
      hospital_name: 'Springfield General Hospital',
      contact_number: '555-9876',
      urgency_level: 'critical',
      status: 'pending',
      request_date: new Date().toISOString(),
      notes: 'Urgent surgery requirements.'
    },
    {
      id: 2,
      requester_id: 1,
      patient_name: 'Jane Foster',
      blood_group: 'A-',
      hospital_name: 'Metropolis Mercy Hospital',
      contact_number: '555-4321',
      urgency_level: 'high',
      status: 'fulfilled',
      request_date: new Date().toISOString(),
      notes: 'Fulfilled by donor Sarah Smith.'
    }
  ],
  donations: [
    {
      id: 1,
      donor_id: 1,
      request_id: null,
      donation_date: '2026-03-15',
      blood_group: 'O+',
      units: 1.0,
      hospital: 'Springfield Blood Bank',
      notes: 'Routine blood drive donation.'
    }
  ]
};

// Initialize JSON database if it doesn't exist
function initJsonDb() {
  const dir = path.dirname(jsonDbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(jsonDbPath)) {
    fs.writeFileSync(jsonDbPath, JSON.stringify(initialData, null, 2), 'utf8');
    console.log('[JSON DB] Seeded fallback database at', jsonDbPath);
  }
}

initJsonDb();

// Load data helper
function loadJsonData() {
  try {
    const raw = fs.readFileSync(jsonDbPath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('[JSON DB] Error reading data, resetting to initial', err);
    return initialData;
  }
}

// Save data helper
function saveJsonData(data) {
  try {
    fs.writeFileSync(jsonDbPath, JSON.stringify(data, null, 2), 'utf8');
  } catch (err) {
    console.error('[JSON DB] Error writing data', err);
  }
}

// Custom JSON SQL Query Executor to simulate MySQL methods
class JsonDatabaseSimulator {
  async execute(sql, params = []) {
    return this.query(sql, params);
  }

  async query(sql, params = []) {
    const data = loadJsonData();
    const sqlNormalized = sql.replace(/\s+/g, ' ').trim();

    // 1. Users queries
    if (sqlNormalized.includes('FROM users WHERE email = ? AND id != ?') || sqlNormalized.includes('FROM users WHERE email = ? AND id !=?')) {
      const email = params[0]?.toLowerCase();
      const id = parseInt(params[1], 10);
      const user = data.users.find(u => u.email.toLowerCase() === email && u.id !== id);
      return [user ? [user] : [], []];
    }

    if (sqlNormalized.includes('FROM users WHERE email = ?')) {
      const email = params[0]?.toLowerCase();
      const user = data.users.find(u => u.email.toLowerCase() === email);
      return [user ? [user] : [], []];
    }

    if (sqlNormalized.includes('FROM users WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const user = data.users.find(u => u.id === id);
      return [user ? [user] : [], []];
    }

    if (sqlNormalized.startsWith('SELECT') && sqlNormalized.includes('FROM users') && !sqlNormalized.includes('WHERE')) {
      return [data.users, []];
    }

    if (sqlNormalized.startsWith('INSERT INTO users')) {
      const [name, email, password, role] = params;
      const newId = data.users.length > 0 ? Math.max(...data.users.map(u => u.id)) + 1 : 1;
      const newUser = {
        id: newId,
        name,
        email,
        password,
        role: role || 'user',
        phone: null,
        address: null,
        profile_image: null,
        blood_group: null,
        created_at: new Date().toISOString()
      };
      data.users.push(newUser);
      saveJsonData(data);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (sqlNormalized.includes('UPDATE users SET name = ?, email = ?, phone = ?, address = ?, profile_image = ?, blood_group = ? WHERE id = ?') ||
        sqlNormalized.includes('UPDATE users SET name=?, email=?, phone=?, address=?, profile_image=?, blood_group=? WHERE id=?')) {
      const [name, email, phone, address, profile_image, blood_group, id] = params;
      const userIdx = data.users.findIndex(u => u.id === parseInt(id, 10));
      if (userIdx !== -1) {
        data.users[userIdx].name = name;
        data.users[userIdx].email = email;
        data.users[userIdx].phone = phone || null;
        data.users[userIdx].address = address || null;
        data.users[userIdx].profile_image = profile_image || null;
        data.users[userIdx].blood_group = blood_group || null;
        saveJsonData(data);
        return [{ affectedRows: 1 }, []];
      }
      return [{ affectedRows: 0 }, []];
    }

    if (sqlNormalized.startsWith('UPDATE users SET role = ? WHERE id = ?')) {
      const [role, id] = params;
      const userIdx = data.users.findIndex(u => u.id === parseInt(id, 10));
      if (userIdx !== -1) {
        data.users[userIdx].role = role;
        saveJsonData(data);
        return [{ affectedRows: 1 }, []];
      }
      return [{ affectedRows: 0 }, []];
    }

    if (sqlNormalized.startsWith('DELETE FROM users WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const filtered = data.users.filter(u => u.id !== id);
      const affectedRows = data.users.length - filtered.length;
      data.users = filtered;
      saveJsonData(data);
      return [{ affectedRows }, []];
    }

    // 2. Donors queries
    if (sqlNormalized.startsWith('SELECT * FROM donors WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const donor = data.donors.find(d => d.id === id);
      return [donor ? [donor] : [], []];
    }

    if (sqlNormalized.startsWith('SELECT * FROM donors')) {
      // Handles filtering optionally
      let results = [...data.donors];

      // Quick filter if specifically searching
      if (sqlNormalized.includes('blood_group = ?') || sqlNormalized.includes('blood_group =?')) {
        const bgIdx = sqlNormalized.includes('blood_group = ?') ? params.indexOf(params.find(p => ['A+','A-','B+','B-','AB+','AB-','O+','O-'].includes(p))) : -1;
        if (params[0]) {
          results = results.filter(d => d.blood_group === params[0]);
        }
      }
      return [results, []];
    }

    if (sqlNormalized.startsWith('INSERT INTO donors')) {
      const [user_id, name, blood_group, age, phone, email, address, last_donation_date, is_available] = params;
      const newId = data.donors.length > 0 ? Math.max(...data.donors.map(d => d.id)) + 1 : 1;
      const newDonor = {
        id: newId,
        user_id: parseInt(user_id, 10),
        name,
        blood_group,
        age: parseInt(age, 10),
        phone,
        email,
        address,
        last_donation_date: last_donation_date || null,
        is_available: is_available === undefined ? true : !!is_available,
        created_at: new Date().toISOString()
      };
      data.donors.push(newDonor);
      saveJsonData(data);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (sqlNormalized.startsWith('UPDATE donors SET name = ?, blood_group = ?, age = ?, phone = ?, email = ?, address = ?, last_donation_date = ?, is_available = ? WHERE id = ?') ||
        sqlNormalized.startsWith('UPDATE donors SET name=?, blood_group=?, age=?, phone=?, email=?, address=?, last_donation_date=?, is_available=? WHERE id=?')) {
      const [name, blood_group, age, phone, email, address, last_donation_date, is_available, id] = params;
      const idx = data.donors.findIndex(d => d.id === parseInt(id, 10));
      if (idx !== -1) {
        data.donors[idx] = {
          ...data.donors[idx],
          name,
          blood_group,
          age: parseInt(age, 10),
          phone,
          email,
          address,
          last_donation_date: last_donation_date || null,
          is_available: is_available === undefined ? true : !!is_available
        };
        saveJsonData(data);
        return [{ affectedRows: 1 }, []];
      }
      return [{ affectedRows: 0 }, []];
    }

    if (sqlNormalized.startsWith('DELETE FROM donors WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const filtered = data.donors.filter(d => d.id !== id);
      const affectedRows = data.donors.length - filtered.length;
      data.donors = filtered;
      saveJsonData(data);
      return [{ affectedRows }, []];
    }

    // 3. Blood Requests queries
    if (sqlNormalized.startsWith('SELECT * FROM blood_requests WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const req = data.blood_requests.find(r => r.id === id);
      return [req ? [req] : [], []];
    }

    if (sqlNormalized.startsWith('SELECT * FROM blood_requests WHERE requester_id = ?')) {
      const reqId = parseInt(params[0], 10);
      const filtered = data.blood_requests.filter(r => r.requester_id === reqId);
      return [filtered, []];
    }

    if (sqlNormalized.startsWith('SELECT * FROM blood_requests')) {
      return [data.blood_requests, []];
    }

    if (sqlNormalized.startsWith('INSERT INTO blood_requests')) {
      const [requester_id, patient_name, blood_group, hospital_name, contact_number, urgency_level, status, notes] = params;
      const newId = data.blood_requests.length > 0 ? Math.max(...data.blood_requests.map(r => r.id)) + 1 : 1;
      const newReq = {
        id: newId,
        requester_id: parseInt(requester_id, 10),
        patient_name,
        blood_group,
        hospital_name,
        contact_number,
        urgency_level,
        status: status || 'pending',
        request_date: new Date().toISOString(),
        notes: notes || ''
      };
      data.blood_requests.push(newReq);
      saveJsonData(data);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (sqlNormalized.startsWith('UPDATE blood_requests SET patient_name = ?, blood_group = ?, hospital_name = ?, contact_number = ?, urgency_level = ?, notes = ? WHERE id = ?') ||
        sqlNormalized.startsWith('UPDATE blood_requests SET patient_name=?, blood_group=?, hospital_name=?, contact_number=?, urgency_level=?, notes=? WHERE id=?')) {
      const [patient_name, blood_group, hospital_name, contact_number, urgency_level, notes, id] = params;
      const idx = data.blood_requests.findIndex(r => r.id === parseInt(id, 10));
      if (idx !== -1) {
        data.blood_requests[idx] = {
          ...data.blood_requests[idx],
          patient_name,
          blood_group,
          hospital_name,
          contact_number,
          urgency_level,
          notes: notes || ''
        };
        saveJsonData(data);
        return [{ affectedRows: 1 }, []];
      }
      return [{ affectedRows: 0 }, []];
    }

    if (sqlNormalized.startsWith('UPDATE blood_requests SET status = ? WHERE id = ?') ||
        sqlNormalized.startsWith('UPDATE blood_requests SET status=? WHERE id=?')) {
      const [status, id] = params;
      const idx = data.blood_requests.findIndex(r => r.id === parseInt(id, 10));
      if (idx !== -1) {
        data.blood_requests[idx].status = status;
        saveJsonData(data);
        return [{ affectedRows: 1 }, []];
      }
      return [{ affectedRows: 0 }, []];
    }

    if (sqlNormalized.startsWith('DELETE FROM blood_requests WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const filtered = data.blood_requests.filter(r => r.id !== id);
      const affectedRows = data.blood_requests.length - filtered.length;
      data.blood_requests = filtered;
      saveJsonData(data);
      return [{ affectedRows }, []];
    }

    // 4. Donations queries
    if (sqlNormalized.startsWith('SELECT * FROM donations WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const don = data.donations.find(d => d.id === id);
      return [don ? [don] : [], []];
    }

    if (sqlNormalized.startsWith('SELECT * FROM donations')) {
      return [data.donations, []];
    }

    if (sqlNormalized.startsWith('INSERT INTO donations')) {
      const [donor_id, request_id, donation_date, blood_group, units, hospital, notes] = params;
      const newId = data.donations.length > 0 ? Math.max(...data.donations.map(d => d.id)) + 1 : 1;
      const newDon = {
        id: newId,
        donor_id: parseInt(donor_id, 10),
        request_id: request_id ? parseInt(request_id, 10) : null,
        donation_date,
        blood_group,
        units: parseFloat(units),
        hospital,
        notes: notes || ''
      };
      data.donations.push(newDon);
      saveJsonData(data);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    if (sqlNormalized.startsWith('UPDATE donations SET donor_id = ?, request_id = ?, donation_date = ?, blood_group = ?, units = ?, hospital = ?, notes = ? WHERE id = ?') ||
        sqlNormalized.startsWith('UPDATE donations SET donor_id=?, request_id=?, donation_date=?, blood_group=?, units=?, hospital=?, notes=? WHERE id=?')) {
      const [donor_id, request_id, donation_date, blood_group, units, hospital, notes, id] = params;
      const idx = data.donations.findIndex(d => d.id === parseInt(id, 10));
      if (idx !== -1) {
        data.donations[idx] = {
          ...data.donations[idx],
          donor_id: parseInt(donor_id, 10),
          request_id: request_id ? parseInt(request_id, 10) : null,
          donation_date,
          blood_group,
          units: parseFloat(units),
          hospital,
          notes: notes || ''
        };
        saveJsonData(data);
        return [{ affectedRows: 1 }, []];
      }
      return [{ affectedRows: 0 }, []];
    }

    if (sqlNormalized.startsWith('DELETE FROM donations WHERE id = ?')) {
      const id = parseInt(params[0], 10);
      const filtered = data.donations.filter(d => d.id !== id);
      const affectedRows = data.donations.length - filtered.length;
      data.donations = filtered;
      saveJsonData(data);
      return [{ affectedRows }, []];
    }

    if (sqlNormalized.startsWith('SELECT * FROM reviews') || sqlNormalized.includes('FROM reviews')) {
      if (!data.reviews) {
        data.reviews = [
          {
            id: 1,
            user_id: 1,
            user_name: 'System Administrator',
            rating: 5,
            comment: 'Fastest blood coordination system in the country. Helping hospitals and clinics connect with direct volunteers instantly. A life-saving platform!',
            created_at: new Date().toISOString()
          },
          {
            id: 2,
            user_id: 2,
            user_name: 'Sarah Smith',
            rating: 5,
            comment: 'Highly intuitive portal. Registered as an A- donor and got matched with an urgent request within minutes. Extremely rewarding experience!',
            created_at: new Date().toISOString()
          }
        ];
        saveJsonData(data);
      }
      return [data.reviews, []];
    }

    if (sqlNormalized.startsWith('INSERT INTO reviews')) {
      if (!data.reviews) data.reviews = [];
      const [user_id, user_name, rating, comment] = params;
      const newId = data.reviews.length > 0 ? Math.max(...data.reviews.map(r => r.id)) + 1 : 1;
      const newReview = {
        id: newId,
        user_id: parseInt(user_id, 10),
        user_name,
        rating: parseInt(rating, 10),
        comment,
        created_at: new Date().toISOString()
      };
      data.reviews.push(newReview);
      saveJsonData(data);
      return [{ insertId: newId, affectedRows: 1 }, []];
    }

    // Default return empty array
    console.warn('[JSON DB SIMULATOR] Unhandled SQL query:', sqlNormalized);
    return [[], []];
  }

  async getConnection() {
    return this;
  }

  release() {
    // No-op for mock
  }
}

// Set up MySQL connection or fallback
let pool = null;
let useFallback = false;

try {
  // We check if the database host is set. In the sandbox container, unless the user provisions MySQL, 
  // we default to fallback to give them a fully functional visual preview instantly.
  if (DB_HOST === 'localhost' || DB_HOST === '127.0.0.1') {
    console.log('[DB] Connecting to MySQL locally is disabled or no server active. Loading live sandbox JSON DB fallback.');
    useFallback = true;
    pool = new JsonDatabaseSimulator();
  } else {
    pool = mysql.createPool({
      host: DB_HOST,
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });
    
    // Quick test to confirm connection works
    const conn = await pool.getConnection();
    conn.release();
    console.log(`[DB] Successfully connected to MySQL Database at ${DB_HOST}`);

    // Safe auto-alter schema updates for custom user fields
    try {
      await pool.query('ALTER TABLE users ADD COLUMN phone VARCHAR(20) DEFAULT NULL');
      console.log('[Schema] Added column phone to users table');
    } catch(e) {}
    try {
      await pool.query('ALTER TABLE users ADD COLUMN address TEXT DEFAULT NULL');
      console.log('[Schema] Added column address to users table');
    } catch(e) {}
    try {
      await pool.query('ALTER TABLE users ADD COLUMN profile_image LONGTEXT DEFAULT NULL');
      console.log('[Schema] Added column profile_image to users table');
    } catch(e) {}
    try {
      await pool.query('ALTER TABLE users ADD COLUMN blood_group VARCHAR(10) DEFAULT NULL');
      console.log('[Schema] Added column blood_group to users table');
    } catch(e) {}
    try {
      await pool.query('ALTER TABLE users MODIFY COLUMN profile_image LONGTEXT DEFAULT NULL');
      console.log('[Schema] Modified column profile_image to LONGTEXT in users table');
    } catch(e) {}
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS reviews (
          id INT AUTO_INCREMENT PRIMARY KEY,
          user_id INT,
          user_name VARCHAR(100),
          rating INT,
          comment TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      console.log('[Schema] Verified reviews table exists');
    } catch(e) {}
  }
} catch (error) {
  console.warn(`[DB] MySQL Connection failed: ${error.message}. Activating JSON fallback database.`);
  useFallback = true;
  pool = new JsonDatabaseSimulator();
}

export default pool;
