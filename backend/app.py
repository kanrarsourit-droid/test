import os
import json
import sqlite3
from datetime import datetime
from flask import Flask, request, jsonify, send_from_directory, session
from werkzeug.security import generate_password_hash, check_password_hash

# Configure Flask app to serve the frontend directory as static files
app = Flask(__name__, static_folder='../frontend', static_url_path='')

# Secure key for signing browser session cookies
app.secret_key = 'bellavista_super_secret_luxe_key_2026'

DATABASE_NAME = 'reservations.db'

# ==========================================
# 1. DATABASE SCHEMA INITIALIZATION
# ==========================================
def init_db():
    """Initializes the database and creates tables if they don't exist."""
    conn = sqlite3.connect(DATABASE_NAME)
    cursor = conn.cursor()
    
    # Create Table: Reservations
    cursor.execute('''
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
    ''')
    
    # Backward compatibility: alter existing tables if they lack the user_id column
    try:
        cursor.execute('ALTER TABLE reservations ADD COLUMN user_id INTEGER REFERENCES users(id)')
    except sqlite3.OperationalError:
        # Column already exists
        pass
    
    # Create Table: Users
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            phone TEXT NOT NULL,
            password_hash TEXT NOT NULL,
            role TEXT DEFAULT 'customer',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    # Create Table: Menu Items
    cursor.execute('''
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
    ''')
    
    # Create Table: Customer Orders
    cursor.execute('''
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
    ''')
    
    # Seed default administrative credentials if not already present
    cursor.execute('SELECT id FROM users WHERE email = ?', ('admin@bellavista.com',))
    if not cursor.fetchone():
        admin_pw_hash = generate_password_hash('admin')
        cursor.execute('''
            INSERT INTO users (name, email, phone, password_hash, role)
            VALUES (?, ?, ?, ?, ?)
        ''', ('Bella Vista Admin', 'admin@bellavista.com', '+39 055 123 4567', admin_pw_hash, 'admin'))
        print("Default administrative account seeded successfully.")
        
    # Seed menu items if table is currently empty
    cursor.execute('SELECT COUNT(*) FROM menu')
    if cursor.fetchone()[0] == 0:
        initial_dishes = [
            (
                'antipasti-1', 'Bruschetta al Pomodoro', '$14', 'assets/antipasti_bruschetta.png', 'antipasti',
                'Fresh vine-ripened heirloom cherry tomatoes tossed with cold-pressed extra virgin olive oil, micro-planed garlic, and sweet Genovese basil. Served on grilled rustic Italian sourdough and crowned with a 25-year aged traditional sweet balsamic vinegar reduction from Modena.',
                '240', '34g', '6g', '8g',
                'Artisanal crusty sourdough, Organic red & yellow cherry tomatoes, Extra virgin olive oil, Fresh sweet Genovese basil, Fresh garlic clove, 25-Year Traditional Balsamic Vinegar of Modena, Sea salt flakes, Cracked black pepper.'
            ),
            (
                'antipasti-2', 'Carpaccio di Manzo', '$22', 'assets/hero_background.png', 'antipasti',
                'Razor-thin shavings of raw, melt-in-your-mouth beef tenderloin sourced from Piedmont. Dressed elegantly with hand-plucked wild baby arugula leaves, salted wild capers, shaved aged Parmigiano-Reggiano, and a luxurious white Alba truffle oil emulsion.',
                '310', '2g', '28g', '21g',
                'Prime beef tenderloin (Piedmontese), Wild baby arugula, Shaved Parmigiano-Reggiano (24 months aged), Salted capers, Cold-pressed olive oil, White Alba truffle essence, Fresh lemon juice, Flaky sea salt.'
            ),
            (
                'secondi-1', 'Tagliatelle al Tartufo', '$32', 'assets/secondi_pasta.png', 'secondi',
                'Freshly made daily egg-rich tagliatelle pasta cooked al dente. Tossed in a velvet-like emulsion of organic sweet pasture butter, pasta cooking water, and grated Parmigiano-Reggiano. Generously crowned at the table with thin shavings of highly prized fresh black winter truffles.',
                '580', '62g', '18g', '28g',
                'Double-zero flour egg pasta, Shaved fresh black winter truffles, Aged Parmigiano-Reggiano, Pasteurized organic sweet butter, Organic vegetable stock, Micro-arugula greens, Truffle salt.'
            ),
            (
                'secondi-2', 'Bistecca alla Fiorentina', '$56', 'assets/hero_background.png', 'secondi',
                'A classic Tuscan thick-cut T-bone steak sourced from Chianina cattle. Dry-aged for 28 days to enhance flavor and tenderness. Seared over glowing oak and hickory embers, brushed with fresh rosemary branches dipped in olive oil, and served with roasted garlic heads.',
                '890', '0g', '72g', '66g',
                '28-day dry-aged Chianina beef T-bone, Organic rosemary sprigs, Cold-pressed extra virgin olive oil, Whole garlic bulbs, Maldon sea salt, Coarse black peppercorns.'
            ),
            (
                'dolci-1', 'Tiramisù Moderno', '$16', 'assets/dolci_tiramisu.png', 'dolci',
                'An artistic, modern approach to the beloved Venetian classic. House-baked ladyfinger biscuits soaked in strong single-origin espresso and dark rum, topped with piped clouds of sweetened, airy organic mascarpone mousse, and dusted with high-grade Dutch cocoa.',
                '420', '45g', '8g', '22g',
                'Organic mascarpone cheese, Fresh farm egg yolks, Savoiardi ladyfingers, Strong single-origin espresso, Dark spiced rum, Fair-trade cane sugar, Premium Dutch cocoa powder, 70% dark chocolate curls.'
            ),
            (
                'dolci-2', 'Panna Cotta al Lampone', '$14', 'assets/antipasti_bruschetta.png', 'dolci',
                'An incredibly smooth, silky chilled cream dessert infused with aromatic Madagascar vanilla beans. Draped with a vibrant, tangy raspberry coulis made from organic forest raspberries, garnished with fresh wild mint, and decorated with delicate flakes of edible 24-karat gold leaf.',
                '350', '32g', '5g', '22g',
                'Organic heavy cream, Whole milk, Madagascar vanilla bean pods, Organic sugar, Gelatin, Fresh wild raspberries, Fresh lemon juice, Edible 24k gold leaf, Fresh mint leaves.'
            )
        ]
        cursor.executemany('''
            INSERT INTO menu (id, title, price, image, category, description, calories, carbs, protein, fat, ingredients)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', initial_dishes)
        print("Menu items successfully seeded.")
        
    conn.commit()
    conn.close()
    print("SQLite Database initialized and schemas verified.")

# Run database setup
init_db()

# ==========================================
# 2. STATIC FILE SERVING ROUTES
# ==========================================
@app.route('/')
def serve_index():
    """Serves the main frontend index.html."""
    return app.send_static_file('index.html')

@app.route('/assets/<path:filename>')
def serve_assets(filename):
    """Serves generated restaurant assets."""
    return send_from_directory('../frontend/assets', filename)

# ==========================================
# 3. SECURE AUTHENTICATION ENDPOINTS
# ==========================================

@app.route('/api/auth/signup', methods=['POST'])
def signup():
    """Registers a new customer, hashes password, and initiates active session."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "Invalid request payload."}), 400
        
        name = data.get('name', '').strip()
        email = data.get('email', '').strip().lower()
        phone = data.get('phone', '').strip()
        password = data.get('password', '')
        confirm_password = data.get('confirm_password', '')

        # Basic validations
        if not all([name, email, phone, password, confirm_password]):
            return jsonify({"success": False, "error": "All registration fields are required."}), 400

        if password != confirm_password:
            return jsonify({"success": False, "error": "Passwords do not match."}), 400

        # Check if email is already taken
        conn = sqlite3.connect(DATABASE_NAME)
        cursor = conn.cursor()
        cursor.execute('SELECT id FROM users WHERE email = ?', (email,))
        if cursor.fetchone():
            conn.close()
            return jsonify({"success": False, "error": "This email address is already registered."}), 400

        # Securely hash password and write to database
        password_hash = generate_password_hash(password)
        cursor.execute('''
            INSERT INTO users (name, email, phone, password_hash, role)
            VALUES (?, ?, ?, ?, 'customer')
        ''', (name, email, phone, password_hash))
        
        user_id = cursor.lastrowid
        conn.commit()
        conn.close()

        # Automatically initiate secure session cookie login
        session['user_id'] = user_id
        session['user_name'] = name
        session['user_role'] = 'customer'

        print(f"Auth Success: Created customer account for {name} ({email}).")
        return jsonify({
            "success": True, 
            "message": "Account created successfully.",
            "user": {"name": name, "email": email, "role": "customer"}
        }), 201

    except Exception as e:
        print(f"Signup exception: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error occurred."}), 500


@app.route('/api/auth/login', methods=['POST'])
def login():
    """Authenticates guest credentials and registers signed browser cookie."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "Invalid request payload."}), 400
        
        email = data.get('email', '').strip().lower()
        password = data.get('password', '')

        if not email or not password:
            return jsonify({"success": False, "error": "Email and password are required."}), 400

        # Retrieve user record
        conn = sqlite3.connect(DATABASE_NAME)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE email = ?', (email,))
        user = cursor.fetchone()
        conn.close()

        # Check existence and password hash match
        if not user or not check_password_hash(user['password_hash'], password):
            return jsonify({"success": False, "error": "Invalid email or password credentials."}), 401

        # Register secure Flask session states
        session['user_id'] = user['id']
        session['user_name'] = user['name']
        session['user_role'] = user['role']

        print(f"Auth Success: Logged in {user['name']} with role '{user['role']}'.")
        return jsonify({
            "success": True,
            "message": "Authenticated successfully.",
            "user": {
                "name": user['name'],
                "email": user['email'],
                "role": user['role']
            }
        }), 200

    except Exception as e:
        print(f"Login exception: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error occurred."}), 500


@app.route('/api/auth/logout', methods=['POST'])
def logout():
    """Clears all session cookie credentials."""
    session.clear()
    return jsonify({"success": True, "message": "Successfully logged out."}), 200


@app.route('/api/auth/me', methods=['GET'])
def get_current_user():
    """Checks active session and returns user profile values if valid."""
    if 'user_id' in session:
        return jsonify({
            "success": True,
            "user": {
                "name": session.get('user_name'),
                "role": session.get('user_role')
            }
        }), 200
    return jsonify({"success": False, "user": None}), 200


@app.route('/api/users/dashboard', methods=['GET'])
def get_user_dashboard():
    """Retrieves current user's profile, booking history, and past order records."""
    try:
        user_id = session.get('user_id')
        if not user_id:
            return jsonify({"success": False, "error": "Unauthorized. Please log in first."}), 401

        conn = sqlite3.connect(DATABASE_NAME)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()

        # 1. Fetch user detail
        cursor.execute('SELECT name, email, phone, role FROM users WHERE id = ?', (user_id,))
        user_row = cursor.fetchone()
        if not user_row:
            conn.close()
            return jsonify({"success": False, "error": "User not found."}), 404

        user_profile = {
            "name": user_row["name"],
            "email": user_row["email"],
            "phone": user_row["phone"],
            "role": user_row["role"]
        }

        # 2. Fetch reservation history
        cursor.execute('SELECT * FROM reservations WHERE user_id = ? ORDER BY date DESC, time DESC', (user_id,))
        reservation_rows = cursor.fetchall()
        reservations_list = []
        for r in reservation_rows:
            reservations_list.append({
                "id": r["id"],
                "name": r["name"],
                "email": r["email"],
                "phone": r["phone"],
                "guests": r["guests"],
                "date": r["date"],
                "time": r["time"],
                "message": r["message"],
                "created_at": r["created_at"]
            })

        # 3. Fetch order history
        cursor.execute('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC', (user_id,))
        order_rows = cursor.fetchall()
        orders_list = []
        for o in order_rows:
            orders_list.append({
                "id": o["id"],
                "name": o["name"],
                "email": o["email"],
                "address": o["address"],
                "phone": o["phone"],
                "payment_method": o["payment_method"],
                "items": json.loads(o["items"]),
                "total_price": o["total_price"],
                "coupon_code": o["coupon_code"],
                "status": o["status"],
                "created_at": o["created_at"]
            })

        conn.close()
        return jsonify({
            "success": True,
            "profile": user_profile,
            "reservations": reservations_list,
            "orders": orders_list
        }), 200

    except Exception as e:
        print(f"Error fetching dashboard data: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error occurred."}), 500


# ==========================================
# 4. RESERVATIONS API ENDPOINTS
# ==========================================

@app.route('/api/reservations', methods=['POST'])
def create_reservation():
    """Receives JSON reservation data, validates it, and saves to SQLite database."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "Invalid request payload. No data received."}), 400
        
        # Extract fields
        name = data.get('name', '').strip()
        email = data.get('email', '').strip()
        phone = data.get('phone', '').strip()
        guests = data.get('guests', '').strip()
        date = data.get('date', '').strip()
        time = data.get('time', '').strip()
        message = data.get('message', '').strip()

        # Input Validation
        if not all([name, email, phone, guests, date, time]):
            return jsonify({"success": False, "error": "All fields are required except special requests."}), 400

        # Save to database
        user_id = session.get('user_id')  # Active user ID, or NULL if guest booking
        
        conn = sqlite3.connect(DATABASE_NAME)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO reservations (user_id, name, email, phone, guests, date, time, message)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, name, email, phone, guests, date, time, message))
        
        conn.commit()
        conn.close()

        print(f"Success: Reservation created for {name} on {date} at {time}.")
        return jsonify({"success": True, "message": "Reservation secured successfully."}), 201

    except Exception as e:
        print(f"Error creating reservation: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error occurred."}), 500


@app.route('/api/reservations', methods=['GET'])
def get_reservations():
    """Retrieves all reservations sorted chronologically by date and time."""
    try:
        # Check permissions - only admin users can access reservation list
        if session.get('user_role') != 'admin':
            return jsonify({"success": False, "error": "Unauthorized access to reservation list."}), 403

        conn = sqlite3.connect(DATABASE_NAME)
        # Use Row factory to access columns by name
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM reservations ORDER BY date ASC, time ASC')
        rows = cursor.fetchall()
        
        # Convert sqlite3 rows to standard Python dictionaries
        reservations_list = []
        for row in rows:
            reservations_list.append({
                "id": row["id"],
                "name": row["name"],
                "email": row["email"],
                "phone": row["phone"],
                "guests": row["guests"],
                "date": row["date"],
                "time": row["time"],
                "message": row["message"],
                "created_at": row["created_at"]
            })
            
        conn.close()
        return jsonify({"success": True, "reservations": reservations_list}), 200

    except Exception as e:
        print(f"Error fetching reservations: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error."}), 500


@app.route('/api/reservations/<int:booking_id>', methods=['DELETE'])
def delete_reservation(booking_id):
    """Deletes a reservation by its ID from the database."""
    try:
        # Check permissions - only admin users can delete
        if session.get('user_role') != 'admin':
            return jsonify({"success": False, "error": "Unauthorized access to modify reservations."}), 403

        conn = sqlite3.connect(DATABASE_NAME)
        cursor = conn.cursor()
        
        # Verify it exists first
        cursor.execute('SELECT id FROM reservations WHERE id = ?', (booking_id,))
        if not cursor.fetchone():
            conn.close()
            return jsonify({"success": False, "error": "Reservation not found."}), 404
            
        # Delete row
        cursor.execute('DELETE FROM reservations WHERE id = ?', (booking_id,))
        conn.commit()
        conn.close()
        
        print(f"Success: Cancelled reservation ID {booking_id}.")
        return jsonify({"success": True, "message": "Reservation successfully cancelled."}), 200

    except Exception as e:
        print(f"Error deleting reservation: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error."}), 500


# ==========================================
# 5. ONLINE ORDERING CART API ENDPOINTS
# ==========================================

@app.route('/api/menu', methods=['GET'])
def get_menu():
    """Retrieves all dynamic menu items from the database."""
    try:
        conn = sqlite3.connect(DATABASE_NAME)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM menu')
        rows = cursor.fetchall()
        conn.close()

        menu_list = []
        for row in rows:
            menu_list.append({
                "id": row["id"],
                "title": row["title"],
                "price": row["price"],
                "image": row["image"],
                "category": row["category"],
                "description": row["description"],
                "calories": row["calories"],
                "carbs": row["carbs"],
                "protein": row["protein"],
                "fat": row["fat"],
                "ingredients": row["ingredients"]
            })
        return jsonify({"success": True, "menu": menu_list}), 200
    except Exception as e:
        print(f"Error fetching menu: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error."}), 500


@app.route('/api/orders', methods=['POST'])
def create_order():
    """Receives JSON shopping cart checkout data, validates it, and saves order to SQLite."""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "Invalid request payload."}), 400
        
        name = data.get('name', '').strip()
        email = data.get('email', '').strip()
        address = data.get('address', '').strip()
        phone = data.get('phone', '').strip()
        payment_method = data.get('payment_method', 'Credit Card').strip()
        items = data.get('items', [])
        total_price = data.get('total_price', 0)
        coupon_code = data.get('coupon_code', '').strip()

        # Basic Validation
        if not all([name, email, address, phone, items]) or total_price <= 0:
            return jsonify({"success": False, "error": "All shipping details and cart items are required."}), 400

        # Save order entry to SQLite database
        user_id = session.get('user_id') # Saved under active logged-in user profile, or NULL if guest checkout
        items_json = json.dumps(items)

        conn = sqlite3.connect(DATABASE_NAME)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO orders (user_id, name, email, address, phone, payment_method, items, total_price, coupon_code)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (user_id, name, email, address, phone, payment_method, items_json, total_price, coupon_code))
        
        order_id = cursor.lastrowid
        conn.commit()
        conn.close()

        print(f"Success: Order #{order_id} secured for {name} ($ {total_price:.2f}).")
        return jsonify({
            "success": True, 
            "message": "Order secured successfully.", 
            "order_id": order_id
        }), 201

    except Exception as e:
        print(f"Error securing order: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error occurred."}), 500


@app.route('/api/orders', methods=['GET'])
def get_orders():
    """Retrieves all placed customer orders sorted chronologically (Admin-only)."""
    try:
        # Check permissions
        if session.get('user_role') != 'admin':
            return jsonify({"success": False, "error": "Unauthorized access to order logs."}), 403

        conn = sqlite3.connect(DATABASE_NAME)
        conn.row_factory = sqlite3.Row
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM orders ORDER BY created_at DESC')
        rows = cursor.fetchall()
        conn.close()

        orders_list = []
        for row in rows:
            orders_list.append({
                "id": row["id"],
                "user_id": row["user_id"],
                "name": row["name"],
                "email": row["email"],
                "address": row["address"],
                "phone": row["phone"],
                "payment_method": row["payment_method"],
                "items": json.loads(row["items"]),
                "total_price": row["total_price"],
                "coupon_code": row["coupon_code"],
                "status": row["status"],
                "created_at": row["created_at"]
            })
        return jsonify({"success": True, "orders": orders_list}), 200

    except Exception as e:
        print(f"Error fetching orders: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error."}), 500


@app.route('/api/orders/<int:order_id>/status', methods=['PUT'])
def update_order_status(order_id):
    """Updates order status to Pending, Preparing, Delivered, or Cancelled (Admin-only)."""
    try:
        # Check permissions
        if session.get('user_role') != 'admin':
            return jsonify({"success": False, "error": "Unauthorized access."}), 403

        data = request.get_json()
        if not data:
            return jsonify({"success": False, "error": "Invalid payload."}), 400

        status = data.get('status', 'Pending').strip()

        conn = sqlite3.connect(DATABASE_NAME)
        cursor = conn.cursor()
        
        # Verify order exists
        cursor.execute('SELECT id FROM orders WHERE id = ?', (order_id,))
        if not cursor.fetchone():
            conn.close()
            return jsonify({"success": False, "error": "Order not found."}), 404

        # Update order status
        cursor.execute('UPDATE orders SET status = ? WHERE id = ?', (status, order_id))
        conn.commit()
        conn.close()
        
        print(f"Success: Updated Order #{order_id} status to '{status}'.")
        return jsonify({"success": True, "message": "Order status updated successfully."}), 200

    except Exception as e:
        print(f"Error updating order status: {str(e)}")
        return jsonify({"success": False, "error": "Internal server error."}), 500


# Start Flask Application
if __name__ == '__main__':
    # Listen on port 5000
    app.run(host='0.0.0.0', port=5000, debug=True)
