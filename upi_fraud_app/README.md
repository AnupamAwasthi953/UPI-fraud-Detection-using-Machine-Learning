# UPI Guard - Real-time UPI Fraud Detection System

## Overview
UPI Guard is an advanced fraud detection system for UPI (Unified Payments Interface) transactions that uses machine learning to identify and prevent fraudulent activities in real-time.

## Features
- **Real-time Fraud Detection**: AI-powered analysis of transactions
- **Multi-user System**: Support for users, merchants, and administrators
- **OTP Authentication**: Secure login with mobile OTP verification
- **Admin Dashboard**: Comprehensive transaction monitoring and user management
- **High Accuracy**: 96.7% accuracy with advanced neural network models
- **Responsive Design**: Mobile-friendly web interface

## Technology Stack
- **Backend**: Python Flask
- **Machine Learning**: Scikit-learn (Neural Network, Random Forest, SVM)
- **Database**: SQLite
- **Frontend**: HTML5, CSS3, JavaScript, Bootstrap 5
- **Authentication**: OTP-based verification

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd upi_fraud_app
   ```

2. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the application**
   ```bash
   python app.py
   ```

4. **Access the application**
   - Open your browser and go to `http://localhost:5000`

## Usage

### Admin Access
- **URL**: `/admin_login`
- **Credentials**: admin/admin
- **Features**:
  - Create and manage users
  - View all transactions
  - Monitor fraud detection statistics
  - System analytics

### User Access
- **URL**: `/login`
- **Authentication**: Mobile OTP
- **Features**:
  - Make secure payments
  - View transaction history
  - Real-time fraud protection
  - Profile management

## Machine Learning Model

The system uses a Multi-Layer Perceptron (Neural Network) with the following features:
- **Input Features**: 28 transaction and behavioral features
- **Architecture**: Hidden layers with 128, 64, and 32 neurons
- **Accuracy**: 96.7%
- **Precision**: 91.7% for fraud detection
- **Real-time Processing**: < 100ms response time

### Key Features Used:
- Transaction amount and patterns
- User and merchant demographics
- Geographic location data
- Time-based patterns
- Device and session information
- Behavioral analytics

## Database Schema

### Users Table
- id, name, email, mobile, birth_date
- address, state_code, zip_code, user_type

### Transactions Table
- transaction_id, sender_id, receiver_id
- amount, transaction_type, status
- fraud_prediction, fraud_probability

### OTP Verification Table
- mobile, otp, expires_at, verified

## API Endpoints

- `GET /` - Home page
- `GET /login` - Login page
- `POST /user_login` - Send OTP
- `POST /verify_otp` - Verify OTP
- `GET /user_dashboard` - User dashboard
- `GET /admin_dashboard` - Admin dashboard
- `POST /make_payment` - Process payment
- `GET /view_transactions` - View all transactions

## Security Features

1. **OTP Authentication**: Multi-factor authentication with mobile OTP
2. **Real-time Monitoring**: Continuous transaction analysis
3. **Fraud Blocking**: Automatic blocking of high-risk transactions
4. **Session Management**: Secure session handling
5. **Data Validation**: Input sanitization and validation

## Demo Data

The system includes demo users and sample transactions for testing:
- Demo mobile numbers: 9876543210, 8765432109, 7654321098
- Admin credentials: admin/admin
- Sample fraud scenarios included

## Screenshots and Features

1. **Home Page**: Feature overview and navigation
2. **Login System**: Mobile OTP authentication
3. **User Dashboard**: Transaction history and payment options
4. **Admin Panel**: System monitoring and user management
5. **Payment Interface**: Fraud detection during transactions
6. **Real-time Alerts**: Immediate fraud notifications

## Future Enhancements

- Integration with real UPI APIs
- SMS/Email OTP delivery
- Advanced analytics dashboard
- Mobile application
- Blockchain-based transaction logging
- Machine learning model updates

## License
This project is for educational and demonstration purposes.

## Contact
For questions or support, please contact the development team.
