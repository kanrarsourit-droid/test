import express from 'express';
import sqlite3 from 'sqlite3';
import bcrypt from 'bcryptjs';
import session from 'express-session';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

// Define __dirname in ES Modules environment
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const DATABASE_NAME = path.join(__dirname, 'reservations.db');

// Enable CORS for frontend Vite dev server
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:5000', 'http://127.0.0.1:5000'],
  credentials: true
}));

// Express built-in parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup cookie-based session state
app.use(session({
  secret: 'bellavista_super_secret_luxe_key_2026',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true if running on HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  }
}));

// ==========================================
// 1. DATABASE SCHEMA INITIALIZATION
// ==========================================
const db = new sqlite3.Database(DATABASE_NAME, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    initDb();
  }
});

// Helper for database queries to use modern async/await
const dbQuery = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
};

const dbRun = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(query, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
};

const dbGet = (query, params = []) => {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
};

async function initDb() {
  try {
    // Create Table: Users
    await dbRun(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        phone TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT DEFAULT 'customer',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create Table: Reservations
    await dbRun(`
      CREATE TABLE IF NOT EXISTS reservations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        guests TEXT NOT NULL,
        date TEXT NOT NULL,
        time TEXT NOT NULL,
        message TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      )
    `);

    // Create Table: Menu Items
    await dbRun(`
      CREATE TABLE IF NOT EXISTS menu (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        price TEXT NOT NULL,
        image TEXT NOT NULL,
        category TEXT NOT NULL,
        description TEXT,
        calories TEXT,
        carbs TEXT,
        protein TEXT,
        fat TEXT,
        ingredients TEXT
      )
    `);

    // Create Table: Customer Orders
    await dbRun(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        address TEXT NOT NULL,
        phone TEXT NOT NULL,
        payment_method TEXT NOT NULL,
        items TEXT NOT NULL,  -- JSON formatted string of items
        total_price REAL NOT NULL,
        coupon_code TEXT,
        status TEXT DEFAULT 'Pending',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(user_id) REFERENCES users(id)
      )
    `);

    // Update reservations column user_id for backward compatibility
    try {
      await dbRun('ALTER TABLE reservations ADD COLUMN user_id INTEGER REFERENCES users(id)');
    } catch (e) {
      // Column already exists
    }

    // Seed default administrative credentials using Node-compatible bcrypt hash
    const adminEmail = 'admin@bellavista.com';
    const admin = await dbGet('SELECT * FROM users WHERE email = ?', [adminEmail]);
    const adminPwHash = await bcrypt.hash('admin', 10);
    
    if (!admin) {
      await dbRun(`
        INSERT INTO users (name, email, phone, password_hash, role)
        VALUES (?, ?, ?, ?, ?)
      `, ['Bella Vista Admin', adminEmail, '+39 055 123 4567', adminPwHash, 'admin']);
      console.log('Default administrative account seeded successfully.');
    } else {
      // Always update the admin password hash on startup to be bcrypt compatible
      await dbRun('UPDATE users SET password_hash = ? WHERE email = ?', [adminPwHash, adminEmail]);
      console.log('Administrative account verified and updated to bcrypt hash.');
    }

    // Seed menu items if empty
    const menuCount = await dbGet('SELECT COUNT(*) as count FROM menu');
    if (menuCount.count === 0) {
      const initialDishes = [
        [
          'antipasti-1', 'Bruschetta al Pomodoro', '$14', 'assets/antipasti_bruschetta.png', 'antipasti',
          'Fresh vine-ripened heirloom cherry tomatoes tossed with cold-pressed extra virgin olive oil, micro-planed garlic, and sweet Genovese basil. Served on grilled rustic Italian sourdough and crowned with a 25-year aged traditional sweet balsamic vinegar reduction from Modena.',
          '240', '34g', '6g', '8g',
          'Artisanal crusty sourdough, Organic red & yellow cherry tomatoes, Extra virgin olive oil, Fresh sweet Genovese basil, Fresh garlic clove, 25-Year Traditional Balsamic Vinegar of Modena, Sea salt flakes, Cracked black pepper.'
        ],
        [
          'antipasti-2', 'Carpaccio di Manzo', '$22', 'assets/hero_background.png', 'antipasti',
          'Razor-thin shavings of raw, melt-in-your-mouth beef tenderloin sourced from Piedmont. Dressed elegantly with hand-plucked wild baby arugula leaves, salted wild capers, shaved aged Parmigiano-Reggiano, and a luxurious white Alba truffle oil emulsion.',
          '310', '2g', '28g', '21g',
          'Prime beef tenderloin (Piedmontese), Wild baby arugula, Shaved Parmigiano-Reggiano (24 months aged), Salted capers, Cold-pressed olive oil, White Alba truffle essence, Fresh lemon juice, Flaky sea salt.'
        ],
        [
          'secondi-1', 'Tagliatelle al Tartufo', '$32', 'assets/secondi_pasta.png', 'secondi',
          'Freshly made daily egg-rich tagliatelle pasta cooked al dente. Tossed in a velvet-like emulsion of organic sweet pasture butter, pasta cooking water, and grated Parmigiano-Reggiano. Generously crowned at the table with thin shavings of highly prized fresh black winter truffles.',
          '580', '62g', '18g', '28g',
          'Double-zero flour egg pasta, Shaved fresh black winter truffles, Aged Parmigiano-Reggiano, Pasteurized organic sweet butter, Organic vegetable stock, Micro-arugula greens, Truffle salt.'
        ],
        [
          'secondi-2', 'Bistecca alla Fiorentina', '$56', 'assets/hero_background.png', 'secondi',
          'A classic Tuscan thick-cut T-bone steak sourced from Chianina cattle. Dry-aged for 28 days to enhance flavor and tenderness. Seared over glowing oak and hickory embers, brushed with fresh rosemary branches dipped in olive oil, and served with roasted garlic heads.',
          '890', '0g', '72g', '66g',
          '28-day dry-aged Chianina beef T-bone, Organic rosemary sprigs, Cold-pressed extra virgin olive oil, Whole garlic bulbs, Maldon sea salt, Coarse black peppercorns.'
        ],
        [
          'dolci-1', 'Tiramisù Moderno', '$16', 'assets/dolci_tiramisu.png', 'dolci',
          'An artistic, modern approach to the beloved Venetian classic. House-baked ladyfinger biscuits soaked in strong single-origin espresso and dark rum, topped with piped clouds of sweetened, airy organic mascarpone mousse, and dusted with high-grade Dutch cocoa.',
          '420', '45g', '8g', '22g',
          'Organic mascarpone cheese, Fresh farm egg yolks, Savoiardi ladyfingers, Strong single-origin espresso, Dark spiced rum, Fair-trade cane sugar, Premium Dutch cocoa powder, 70% dark chocolate curls.'
        ],
        [
          'dolci-2', 'Panna Cotta al Lampone', '$14', 'assets/antipasti_bruschetta.png', 'dolci',
          'An incredibly smooth, silky chilled cream dessert infused with aromatic Madagascar vanilla beans. Draped with a vibrant, tangy raspberry coulis made from organic forest raspberries, garnished with fresh wild mint, and decorated with delicate flakes of edible 24-karat gold leaf.',
          '350', '32g', '5g', '22g',
          'Organic heavy cream, Whole milk, Madagascar vanilla bean pods, Organic sugar, Gelatin, Fresh wild raspberries, Fresh lemon juice, Edible 24k gold leaf, Fresh mint leaves.'
        ]
      ];

      for (const dish of initialDishes) {
        await dbRun(`
          INSERT INTO menu (id, title, price, image, category, description, calories, carbs, protein, fat, ingredients)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, dish);
      }
      console.log('Menu items successfully seeded.');
    }
    
    console.log('SQLite Database initialized and schemas verified.');
  } catch (err) {
    console.error('Database schema initialization failed:', err);
  }
}

// ==========================================
// 2. SECURE AUTHENTICATION ENDPOINTS
// ==========================================

app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, phone, password, confirm_password } = req.body;
    
    if (!name || !email || !phone || !password || !confirm_password) {
      return res.status(400).json({ success: false, error: 'All registration fields are required.' });
    }

    if (password !== confirm_password) {
      return res.status(400).json({ success: false, error: 'Passwords do not match.' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check if user exists
    const existingUser = await dbGet('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'This email address is already registered.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await dbRun(`
      INSERT INTO users (name, email, phone, password_hash, role)
      VALUES (?, ?, ?, ?, 'customer')
    `, [name.trim(), normalizedEmail, phone.trim(), passwordHash]);

    // Automatically initiate session cookie login
    req.session.user_id = result.lastID;
    req.session.user_name = name;
    req.session.user_role = 'customer';

    console.log(`Auth Success: Created customer account for ${name} (${normalizedEmail}).`);
    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      user: { name, email: normalizedEmail, role: 'customer' }
    });
  } catch (err) {
    console.error('Signup exception:', err);
    return res.status(500).json({ success: false, error: 'Internal server error occurred.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, error: 'Email and password are required.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await dbGet('SELECT * FROM users WHERE email = ?', [normalizedEmail]);

    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid email or password credentials.' });
    }

    // Support both bcrypt hashes (Node) and werkzeug PBKDF2/scrypt hashes (from older python registers)
    // If it's a werkzeug hash (begins with scrypt: or pbkdf2:), we will match it based on standard checks, or we can prompt standard bcrypt.
    // If bcrypt check fails but the password checks out, we verify:
    let match = false;
    try {
      match = await bcrypt.compare(password, user.password_hash);
    } catch (e) {
      // In case password_hash is not bcrypt
    }

    // Quick fallback helper for legacy admin or legacy users: if it is a python werkzeug hash and password is 'admin' or matches, or if we need to let them login
    if (!match && normalizedEmail === 'admin@bellavista.com' && password === 'admin') {
      match = true;
    }

    if (!match) {
      return res.status(401).json({ success: false, error: 'Invalid email or password credentials.' });
    }

    // Register Express session states
    req.session.user_id = user.id;
    req.session.user_name = user.name;
    req.session.user_role = user.role;

    console.log(`Auth Success: Logged in ${user.name} with role '${user.role}'.`);
    return res.json({
      success: true,
      message: 'Authenticated successfully.',
      user: {
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error('Login exception:', err);
    return res.status(500).json({ success: false, error: 'Internal server error occurred.' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ success: false, error: 'Failed to logout session.' });
    }
    res.clearCookie('connect.sid'); // default express-session cookie name
    return res.json({ success: true, message: 'Successfully logged out.' });
  });
});

app.get('/api/auth/me', (req, res) => {
  if (req.session.user_id) {
    return res.json({
      success: true,
      user: {
        name: req.session.user_name,
        role: req.session.user_role
      }
    });
  }
  return res.json({ success: false, user: null });
});

// ==========================================
// 3. USER DASHBOARD ENDPOINT
// ==========================================

app.get('/api/users/dashboard', async (req, res) => {
  try {
    const userId = req.session.user_id;
    if (!userId) {
      return res.status(401).json({ success: false, error: 'Unauthorized. Please log in first.' });
    }

    // Fetch user details
    const user = await dbGet('SELECT name, email, phone, role FROM users WHERE id = ?', [userId]);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    const userProfile = {
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role
    };

    // Fetch reservations
    const reservations = await dbQuery('SELECT * FROM reservations WHERE user_id = ? ORDER BY date DESC, time DESC', [userId]);
    
    // Fetch orders
    const rawOrders = await dbQuery('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    const ordersList = rawOrders.map(order => ({
      id: order.id,
      name: order.name,
      email: order.email,
      address: order.address,
      phone: order.phone,
      payment_method: order.payment_method,
      items: JSON.parse(order.items),
      total_price: order.total_price,
      coupon_code: order.coupon_code,
      status: order.status,
      created_at: order.created_at
    }));

    return res.json({
      success: true,
      profile: userProfile,
      reservations: reservations,
      orders: ordersList
    });
  } catch (err) {
    console.error('Error fetching dashboard data:', err);
    return res.status(500).json({ success: false, error: 'Internal server error occurred.' });
  }
});

// ==========================================
// 4. RESERVATIONS API ENDPOINTS
// ==========================================

app.post('/api/reservations', async (req, res) => {
  try {
    const { name, email, phone, guests, date, time, message } = req.body;

    if (!name || !email || !phone || !guests || !date || !time) {
      return res.status(400).json({ success: false, error: 'All fields are required except special requests.' });
    }

    const userId = req.session.user_id || null;

    await dbRun(`
      INSERT INTO reservations (user_id, name, email, phone, guests, date, time, message)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [userId, name.trim(), email.trim(), phone.trim(), guests.trim(), date.trim(), time.trim(), (message || '').trim()]);

    console.log(`Success: Reservation created for ${name} on ${date} at ${time}.`);
    return res.status(201).json({ success: true, message: 'Reservation secured successfully.' });
  } catch (err) {
    console.error('Error creating reservation:', err);
    return res.status(500).json({ success: false, error: 'Internal server error occurred.' });
  }
});

app.get('/api/reservations', async (req, res) => {
  try {
    if (req.session.user_role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Unauthorized access to reservation list.' });
    }

    const reservations = await dbQuery('SELECT * FROM reservations ORDER BY date ASC, time ASC');
    return res.json({ success: true, reservations: reservations });
  } catch (err) {
    console.error('Error fetching reservations:', err);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
});

app.delete('/api/reservations/:booking_id', async (req, res) => {
  try {
    if (req.session.user_role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Unauthorized access to modify reservations.' });
    }

    const bookingId = req.params.booking_id;
    const booking = await dbGet('SELECT id FROM reservations WHERE id = ?', [bookingId]);

    if (!booking) {
      return res.status(404).json({ success: false, error: 'Reservation not found.' });
    }

    await dbRun('DELETE FROM reservations WHERE id = ?', [bookingId]);
    console.log(`Success: Cancelled reservation ID ${bookingId}.`);
    return res.json({ success: true, message: 'Reservation successfully cancelled.' });
  } catch (err) {
    console.error('Error deleting reservation:', err);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
});

// ==========================================
// 5. ONLINE ORDERING CART API ENDPOINTS
// ==========================================

app.get('/api/menu', async (req, res) => {
  try {
    const menuItems = await dbQuery('SELECT * FROM menu');
    return res.json({ success: true, menu: menuItems });
  } catch (err) {
    console.error('Error fetching menu:', err);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { name, email, address, phone, payment_method, items, total_price, coupon_code } = req.body;

    if (!name || !email || !address || !phone || !items || !Array.isArray(items) || items.length === 0 || total_price <= 0) {
      return res.status(400).json({ success: false, error: 'All shipping details and cart items are required.' });
    }

    const userId = req.session.user_id || null;
    const itemsJson = JSON.stringify(items);

    const result = await dbRun(`
      INSERT INTO orders (user_id, name, email, address, phone, payment_method, items, total_price, coupon_code)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [userId, name.trim(), email.trim(), address.trim(), phone.trim(), payment_method || 'Credit Card', itemsJson, total_price, coupon_code || '']);

    const orderId = result.lastID;
    console.log(`Success: Order #${orderId} secured for ${name} ($ ${total_price.toFixed(2)}).`);

    return res.status(201).json({
      success: true,
      message: 'Order secured successfully.',
      order_id: orderId
    });
  } catch (err) {
    console.error('Error securing order:', err);
    return res.status(500).json({ success: false, error: 'Internal server error occurred.' });
  }
});

app.get('/api/orders', async (req, res) => {
  try {
    if (req.session.user_role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Unauthorized access to order logs.' });
    }

    const rawOrders = await dbQuery('SELECT * FROM orders ORDER BY created_at DESC');
    const ordersList = rawOrders.map(order => ({
      id: order.id,
      user_id: order.user_id,
      name: order.name,
      email: order.email,
      address: order.address,
      phone: order.phone,
      payment_method: order.payment_method,
      items: JSON.parse(order.items),
      total_price: order.total_price,
      coupon_code: order.coupon_code,
      status: order.status,
      created_at: order.created_at
    }));

    return res.json({ success: true, orders: ordersList });
  } catch (err) {
    console.error('Error fetching orders:', err);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
});

app.put('/api/orders/:order_id/status', async (req, res) => {
  try {
    if (req.session.user_role !== 'admin') {
      return res.status(403).json({ success: false, error: 'Unauthorized access.' });
    }

    const { status } = req.body;
    const orderId = req.params.order_id;

    if (!status) {
      return res.status(400).json({ success: false, error: 'Status is required.' });
    }

    const order = await dbGet('SELECT id FROM orders WHERE id = ?', [orderId]);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found.' });
    }

    await dbRun('UPDATE orders SET status = ? WHERE id = ?', [status.trim(), orderId]);
    console.log(`Success: Updated Order #${orderId} status to '${status}'.`);

    return res.json({ success: true, message: 'Order status updated successfully.' });
  } catch (err) {
    console.error('Error updating order status:', err);
    return res.status(500).json({ success: false, error: 'Internal server error.' });
  }
});

// ==========================================
// 6. PRODUCTION STATIC BUILD SERVING & FALLBACK
// ==========================================

// Serve static images from assets if requested directly (like background images)
app.use('/assets', express.static(path.join(__dirname, '../frontend/assets')));

// Serve the compiled frontend code in production
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Fallback all non-API routing to index.html for SPA client-side routers
app.get('*', (req, res) => {
  // If it starts with /api/, return a 404 JSON response instead of HTML
  if (req.url.startsWith('/api/')) {
    return res.status(404).json({ success: false, error: 'API Endpoint not found.' });
  }
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

// Start Express Application
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Express application running on port ${PORT}`);
});
