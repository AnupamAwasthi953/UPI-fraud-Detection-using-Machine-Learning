import os
import pickle
import pandas as pd
import numpy as np
from flask import Flask, render_template, request, jsonify, session, redirect, url_for, flash
from sklearn.preprocessing import StandardScaler, LabelEncoder
import random
import sqlite3
from datetime import datetime, timedelta

app = Flask(__name__)
app.secret_key = 'upi_fraud_detection_secret_key_2024'

# Load the trained model and preprocessing objects
try:
    with open('best_model.pkl', 'rb') as f:
        model = pickle.load(f)
    with open('scaler.pkl', 'rb') as f:
        scaler = pickle.load(f)
    with open('label_encoders.pkl', 'rb') as f:
        label_encoders = pickle.load(f)
    with open('feature_columns.pkl', 'rb') as f:
        feature_columns = pickle.load(f)
    print("Model loaded successfully!")
except Exception as e:
    print(f"Error loading model: {e}")
    model = None

# Database initialization
def init_db():
    conn = sqlite3.connect('upi_fraud.db')
    cursor = conn.cursor()

    # Users table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            mobile TEXT UNIQUE NOT NULL,
            birth_date TEXT NOT NULL,
            address TEXT NOT NULL,
            state_code INTEGER NOT NULL,
            zip_code TEXT NOT NULL,
            user_type TEXT DEFAULT 'user',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Transactions table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            transaction_id TEXT UNIQUE NOT NULL,
            sender_id INTEGER,
            receiver_id INTEGER,
            amount REAL NOT NULL,
            transaction_type TEXT NOT NULL,
            status TEXT NOT NULL,
            fraud_prediction INTEGER DEFAULT 0,
            fraud_probability REAL DEFAULT 0.0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # OTP table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS otp_verification (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            mobile TEXT NOT NULL,
            otp TEXT NOT NULL,
            expires_at TIMESTAMP NOT NULL,
            verified INTEGER DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    conn.commit()
    conn.close()

# Initialize database
init_db()

def predict_fraud_probability(transaction_data):
    """Predict fraud probability for a transaction"""
    if model is None:
        return 0.0, 0

    try:
        # Create feature vector based on available data
        feature_mapping = {
            'Transaction_Amount': transaction_data.get('amount', 0),
            'User_Age': transaction_data.get('user_age', 30),
            'Merchant_Age': transaction_data.get('merchant_age', 35),
            'User_State_Code': transaction_data.get('user_state', 22),
            'Merchant_State_Code': transaction_data.get('merchant_state', 22),
            'Transaction_Frequency': transaction_data.get('frequency', 5),
            'Days_Since_Last_Transaction': transaction_data.get('days_since_last', 1),
            'Transaction_Amount_Deviation': transaction_data.get('amount_deviation', 0),
            'Session_Duration': transaction_data.get('session_duration', 300),
            'Transaction_Hour': datetime.now().hour,
            'Is_Weekend': 1 if datetime.now().weekday() >= 5 else 0,
            'Is_Holiday': 0,
            'Device_Change': transaction_data.get('device_change', 0),
            'Location_Change': transaction_data.get('location_change', 0),
            'Day_of_Month': datetime.now().day,
            'Month': datetime.now().month,
            'Day_of_Week': datetime.now().weekday(),
            'Large_Amount': 1 if transaction_data.get('amount', 0) > 1000 else 0,
            'Small_Amount': 1 if transaction_data.get('amount', 0) < 10 else 0,
            'Late_Night': 1 if datetime.now().hour >= 22 or datetime.now().hour <= 5 else 0,
            'Weekend_Transaction': 1 if datetime.now().weekday() >= 5 else 0,
            'Rapid_Transaction': 1 if transaction_data.get('days_since_last', 1) == 0 else 0,
            'High_Frequency': 1 if transaction_data.get('frequency', 5) > 30 else 0,
            'Transaction_Type_encoded': 0,
            'Merchant_Category_encoded': 0,
            'Payment_Gateway_encoded': 0,
            'Transaction_Channel_encoded': 0,
            'IP_Country_encoded': 0
        }

        # Create feature vector in the correct order
        feature_vector = []
        for col in feature_columns:
            feature_vector.append(feature_mapping.get(col, 0))

        # Scale the features
        X_scaled = scaler.transform([feature_vector])

        # Predict
        if hasattr(model, 'predict_proba'):
            fraud_prob = model.predict_proba(X_scaled)[0][1]
        else:
            fraud_prob = model.predict(X_scaled)[0]

        is_fraud = 1 if fraud_prob > 0.5 else 0

        return fraud_prob, is_fraud

    except Exception as e:
        print(f"Error in prediction: {e}")
        return 0.0, 0

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/login')
def login():
    return render_template('login.html')

@app.route('/admin_login', methods=['GET', 'POST'])
def admin_login():
    if request.method == 'POST':
        username = request.form.get('username')
        password = request.form.get('password')

        if username == 'admin' and password == 'admin':
            session['user_type'] = 'admin'
            session['user_id'] = 'admin'
            return redirect(url_for('admin_dashboard'))
        else:
            flash('Invalid credentials', 'error')

    return render_template('admin_login.html')

@app.route('/user_login', methods=['POST'])
def user_login():
    mobile = request.form.get('mobile')

    if not mobile:
        return jsonify({'success': False, 'message': 'Mobile number is required'})

    # Check if user exists
    conn = sqlite3.connect('upi_fraud.db')
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM users WHERE mobile = ?', (mobile,))
    user = cursor.fetchone()
    conn.close()

    if not user:
        return jsonify({'success': False, 'message': 'User not found. Please register first.'})

    # Generate OTP
    otp = str(random.randint(100000, 999999))

    # Store OTP in database
    conn = sqlite3.connect('upi_fraud.db')
    cursor = conn.cursor()
    cursor.execute('DELETE FROM otp_verification WHERE mobile = ?', (mobile,))
    expires_at = datetime.now() + timedelta(minutes=10)
    cursor.execute("""
        INSERT INTO otp_verification (mobile, otp, expires_at)
        VALUES (?, ?, ?)
    """, (mobile, otp, expires_at))
    conn.commit()
    conn.close()

    return jsonify({
        'success': True, 
        'message': 'OTP sent successfully',
        'otp': otp  # Only for demo
    })

@app.route('/verify_otp', methods=['POST'])
def verify_otp():
    mobile = request.form.get('mobile')
    otp = request.form.get('otp')

    if not mobile or not otp:
        return jsonify({'success': False, 'message': 'Mobile and OTP are required'})

    # Verify OTP
    conn = sqlite3.connect('upi_fraud.db')
    cursor = conn.cursor()
    cursor.execute("""
        SELECT * FROM otp_verification 
        WHERE mobile = ? AND otp = ? AND expires_at > ? AND verified = 0
    """, (mobile, otp, datetime.now()))
    otp_record = cursor.fetchone()

    if otp_record:
        cursor.execute('UPDATE otp_verification SET verified = 1 WHERE id = ?', (otp_record[0],))
        cursor.execute('SELECT * FROM users WHERE mobile = ?', (mobile,))
        user = cursor.fetchone()
        conn.commit()
        conn.close()

        session['user_id'] = user[0]
        session['user_type'] = user[8]
        session['mobile'] = mobile

        return jsonify({'success': True, 'redirect': '/user_dashboard'})
    else:
        conn.close()
        return jsonify({'success': False, 'message': 'Invalid or expired OTP'})

@app.route('/admin_dashboard')
def admin_dashboard():
    if session.get('user_type') != 'admin':
        return redirect(url_for('login'))

    conn = sqlite3.connect('upi_fraud.db')
    cursor = conn.cursor()

    cursor.execute('SELECT COUNT(*) FROM users')
    total_users = cursor.fetchone()[0]

    cursor.execute('SELECT COUNT(*) FROM transactions')
    total_transactions = cursor.fetchone()[0]

    cursor.execute('SELECT COUNT(*) FROM transactions WHERE fraud_prediction = 1')
    fraud_transactions = cursor.fetchone()[0]

    conn.close()

    stats = {
        'total_users': total_users,
        'total_transactions': total_transactions,
        'fraud_transactions': fraud_transactions
    }

    return render_template('admin_dashboard.html', stats=stats)

@app.route('/user_dashboard')
def user_dashboard():
    if 'user_id' not in session:
        return redirect(url_for('login'))

    conn = sqlite3.connect('upi_fraud.db')
    cursor = conn.cursor()

    cursor.execute('SELECT * FROM users WHERE id = ?', (session['user_id'],))
    user = cursor.fetchone()

    cursor.execute("""
        SELECT t.*, u.name as receiver_name 
        FROM transactions t
        LEFT JOIN users u ON t.receiver_id = u.id
        WHERE t.sender_id = ?
        ORDER BY t.created_at DESC LIMIT 10
    """, (session['user_id'],))
    transactions = cursor.fetchall()

    conn.close()

    return render_template('user_dashboard.html', user=user, transactions=transactions)

@app.route('/create_user', methods=['GET', 'POST'])
def create_user():
    if session.get('user_type') != 'admin':
        return redirect(url_for('login'))

    if request.method == 'POST':
        name = request.form.get('name')
        email = request.form.get('email')
        mobile = request.form.get('mobile')
        birth_date = request.form.get('birth_date')
        address = request.form.get('address')
        state_code = request.form.get('state_code')
        zip_code = request.form.get('zip_code')

        try:
            conn = sqlite3.connect('upi_fraud.db')
            cursor = conn.cursor()
            cursor.execute("""
                INSERT INTO users (name, email, mobile, birth_date, address, state_code, zip_code)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            """, (name, email, mobile, birth_date, address, state_code, zip_code))
            conn.commit()
            conn.close()
            flash('User created successfully!', 'success')
            return redirect(url_for('admin_dashboard'))
        except sqlite3.IntegrityError:
            flash('User with this email or mobile already exists!', 'error')

    return render_template('create_user.html')

@app.route('/make_payment', methods=['GET', 'POST'])
def make_payment():
    if 'user_id' not in session:
        return redirect(url_for('login'))

    if request.method == 'POST':
        amount = float(request.form.get('amount', 0))
        receiver_mobile = request.form.get('receiver_mobile')

        conn = sqlite3.connect('upi_fraud.db')
        cursor = conn.cursor()
        cursor.execute('SELECT * FROM users WHERE mobile = ?', (receiver_mobile,))
        receiver = cursor.fetchone()

        if not receiver:
            flash('Receiver not found!', 'error')
            return render_template('make_payment.html')

        cursor.execute('SELECT * FROM users WHERE id = ?', (session['user_id'],))
        sender = cursor.fetchone()

        # Prepare transaction data for fraud detection
        transaction_data = {
            'amount': amount,
            'user_age': 30,
            'merchant_age': 35,
            'user_state': sender[6],
            'merchant_state': receiver[6],
            'frequency': 5,
            'days_since_last': 1,
            'amount_deviation': 0,
            'session_duration': 300,
            'device_change': 0,
            'location_change': 1 if sender[6] != receiver[6] else 0
        }

        # Predict fraud
        fraud_prob, is_fraud = predict_fraud_probability(transaction_data)

        # Create transaction record
        transaction_id = f"TXN{datetime.now().strftime('%Y%m%d%H%M%S')}{random.randint(100, 999)}"

        if is_fraud and fraud_prob > 0.7:
            status = 'BLOCKED'
            flash(f'Transaction blocked! Fraud probability: {fraud_prob:.2%}', 'error')
        else:
            status = 'SUCCESS'
            flash(f'Transaction successful! Amount: ₹{amount}', 'success')

        # Insert transaction
        cursor.execute("""
            INSERT INTO transactions 
            (transaction_id, sender_id, receiver_id, amount, transaction_type, status, fraud_prediction, fraud_probability)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (transaction_id, session['user_id'], receiver[0], amount, 'P2P', status, is_fraud, fraud_prob))

        conn.commit()
        conn.close()

        return redirect(url_for('user_dashboard'))

    return render_template('make_payment.html')

@app.route('/view_transactions')
def view_transactions():
    if session.get('user_type') != 'admin':
        return redirect(url_for('login'))

    conn = sqlite3.connect('upi_fraud.db')
    cursor = conn.cursor()
    cursor.execute("""
        SELECT t.*, s.name as sender_name, r.name as receiver_name
        FROM transactions t
        LEFT JOIN users s ON t.sender_id = s.id
        LEFT JOIN users r ON t.receiver_id = r.id
        ORDER BY t.created_at DESC
    """)
    transactions = cursor.fetchall()
    conn.close()

    return render_template('view_transactions.html', transactions=transactions)

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('index'))

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
