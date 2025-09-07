# Demo Users for Testing UPI Guard

## Admin Login
- Username: admin
- Password: admin

## Demo Users (Mobile Numbers for OTP Login)
1. **Normal User**
   - Mobile: 9876543210
   - Name: Demo User 1
   - State: Tamil Nadu (22)

2. **High-Risk User**
   - Mobile: 8765432109  
   - Name: Demo User 2
   - State: West Bengal (27)

3. **Merchant Account**
   - Mobile: 7654321098
   - Name: Demo Merchant
   - State: Maharashtra (15)

## Testing Scenarios

### Safe Transactions
- Amount: ₹50 - ₹500
- Normal business hours (9 AM - 9 PM)
- Known recipients

### Suspicious Transactions
- Amount: > ₹5000 (triggers large amount flag)
- Amount: < ₹5 (triggers small amount flag)  
- Late night hours (10 PM - 6 AM)
- Cross-state transactions
- Rapid consecutive transactions

## OTP Notes
- In demo mode, OTP is displayed in the UI
- In production, OTP would be sent via SMS/Email
- OTP expires in 10 minutes
