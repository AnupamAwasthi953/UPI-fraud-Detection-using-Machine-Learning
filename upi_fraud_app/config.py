# UPI Guard Configuration

# Flask Settings
DEBUG = True
SECRET_KEY = 'upi_fraud_detection_secret_key_2024'
HOST = '0.0.0.0'
PORT = 5000

# Database Settings
DATABASE_URL = 'upi_fraud.db'

# Machine Learning Model Settings
MODEL_PATH = 'best_model.pkl'
SCALER_PATH = 'scaler.pkl'
ENCODERS_PATH = 'label_encoders.pkl'
FEATURES_PATH = 'feature_columns.pkl'

# Fraud Detection Thresholds
FRAUD_THRESHOLD = 0.5
HIGH_RISK_THRESHOLD = 0.7
BLOCK_THRESHOLD = 0.8

# OTP Settings
OTP_EXPIRY_MINUTES = 10
OTP_LENGTH = 6

# Transaction Limits
MIN_TRANSACTION_AMOUNT = 1.0
MAX_TRANSACTION_AMOUNT = 100000.0

# Security Settings
SESSION_TIMEOUT_MINUTES = 30
MAX_LOGIN_ATTEMPTS = 3
