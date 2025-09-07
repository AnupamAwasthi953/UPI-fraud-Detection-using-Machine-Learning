// UPI Guard Application JavaScript

// Application State
let currentUser = null;
let currentUserType = 'user';
let loginType = 'user';
let otpSent = false;
let fraudAnalysisInProgress = false;

// Demo Data
const demoData = {
    users: [
        {
            id: 1,
            name: "Rahul Kumar", 
            mobile: "9876543210",
            email: "rahul@example.com",
            state: "Tamil Nadu",
            user_type: "user"
        },
        {
            id: 2,
            name: "Priya Sharma",
            mobile: "8765432109", 
            email: "priya@example.com",
            state: "Maharashtra",
            user_type: "user"
        },
        {
            id: 3,
            name: "Merchant Store",
            mobile: "7654321098",
            email: "merchant@example.com", 
            state: "Karnataka",
            user_type: "merchant"
        }
    ],
    transactions: [
        {
            id: "TXN001",
            sender: "Rahul Kumar",
            receiver: "Priya Sharma", 
            amount: 250.00,
            status: "SUCCESS",
            fraud_probability: 0.15,
            timestamp: "2024-12-07 14:30:00",
            type: "P2P"
        },
        {
            id: "TXN002", 
            sender: "Priya Sharma",
            receiver: "Merchant Store",
            amount: 50000.00,
            status: "BLOCKED",
            fraud_probability: 0.85, 
            timestamp: "2024-12-07 02:15:00",
            type: "P2M"
        },
        {
            id: "TXN003",
            sender: "Rahul Kumar", 
            receiver: "Unknown User",
            amount: 5.00,
            status: "WARNING",
            fraud_probability: 0.65,
            timestamp: "2024-12-07 23:45:00", 
            type: "P2P"
        }
    ],
    systemStats: {
        total_users: 1250,
        total_transactions: 45670,
        fraud_detected: 2834,
        accuracy: 96.7,
        precision: 91.7,
        recall: 52.4,
        blocked_amount: 1250000
    }
};

// Utility Functions
function showToast(message, type = 'info') {
    const toast = document.getElementById('liveToast');
    const toastBody = toast.querySelector('.toast-body');
    const toastHeader = toast.querySelector('.toast-header');
    
    // Set toast content
    toastBody.textContent = message;
    
    // Set toast type styling
    toast.className = 'toast show';
    if (type === 'success') {
        toastHeader.className = 'toast-header bg-success text-white';
    } else if (type === 'error') {
        toastHeader.className = 'toast-header bg-danger text-white';
    } else if (type === 'warning') {
        toastHeader.className = 'toast-header bg-warning text-dark';
    } else {
        toastHeader.className = 'toast-header bg-primary text-white';
    }
    
    // Show toast
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
}

function formatCurrency(amount) {
    return '₹' + amount.toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

function formatDateTime(dateTimeString) {
    const date = new Date(dateTimeString);
    return date.toLocaleDateString('en-IN') + ' ' + date.toLocaleTimeString('en-IN', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

function getRiskLevel(probability) {
    if (probability < 0.3) return 'low';
    if (probability < 0.7) return 'medium';
    return 'high';
}

function getRiskColor(level) {
    switch(level) {
        case 'low': return 'success';
        case 'medium': return 'warning';
        case 'high': return 'danger';
        default: return 'secondary';
    }
}

function getStatusClass(status) {
    switch(status) {
        case 'SUCCESS': return 'status-success';
        case 'BLOCKED': return 'status-blocked';
        case 'WARNING': return 'status-warning';
        default: return 'status-info';
    }
}

// Page Navigation
function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.add('d-none');
    });
    
    // Show selected page - handle both page and dashboard IDs
    let targetPage;
    if (pageId.includes('-dashboard')) {
        targetPage = document.getElementById(pageId);
    } else {
        targetPage = document.getElementById(pageId + '-page');
    }
    
    if (targetPage) {
        targetPage.classList.remove('d-none');
        targetPage.classList.add('fade-in');
    }
    
    // Update navigation
    updateNavigation();
}

function showDashboard() {
    if (currentUserType === 'admin') {
        showPage('admin-dashboard');
        loadAdminDashboard();
    } else {
        showPage('user-dashboard');
        loadUserDashboard();
    }
}

function updateNavigation() {
    const navDashboard = document.getElementById('nav-dashboard');
    const navLogout = document.getElementById('nav-logout');
    
    if (currentUser) {
        navDashboard.classList.remove('d-none');
        navLogout.classList.remove('d-none');
    } else {
        navDashboard.classList.add('d-none');
        navLogout.classList.add('d-none');
    }
}

// Login System
function switchLoginType(type) {
    loginType = type;
    const userForm = document.getElementById('user-login-form');
    const adminForm = document.getElementById('admin-login-form');
    const userBtn = document.getElementById('user-login-btn');
    const adminBtn = document.getElementById('admin-login-btn');
    
    if (type === 'user') {
        userForm.classList.remove('d-none');
        adminForm.classList.add('d-none');
        userBtn.classList.add('active');
        userBtn.classList.remove('btn--outline');
        userBtn.classList.add('btn--primary');
        adminBtn.classList.remove('active');
        adminBtn.classList.remove('btn--primary');
        adminBtn.classList.add('btn--outline');
    } else {
        adminForm.classList.remove('d-none');
        userForm.classList.add('d-none');
        adminBtn.classList.add('active');
        adminBtn.classList.remove('btn--outline');
        adminBtn.classList.add('btn--primary');
        userBtn.classList.remove('active');
        userBtn.classList.remove('btn--primary');
        userBtn.classList.add('btn--outline');
    }
    
    // Reset OTP section
    otpSent = false;
    document.getElementById('otp-section').classList.add('d-none');
    document.getElementById('user-login-submit').textContent = 'Send OTP';
}

function handleUserLogin(event) {
    event.preventDefault();
    
    if (!otpSent) {
        // Send OTP
        const mobile = document.getElementById('user-mobile').value;
        if (mobile.length !== 10) {
            showToast('Please enter a valid 10-digit mobile number', 'error');
            return;
        }
        
        // Simulate OTP sending
        document.getElementById('otp-section').classList.remove('d-none');
        document.getElementById('user-login-submit').textContent = 'Verify OTP';
        document.getElementById('demo-otp').textContent = '123456';
        otpSent = true;
        showToast('OTP sent successfully! Use: 123456', 'success');
        
    } else {
        // Verify OTP
        const otp = document.getElementById('user-otp').value;
        const mobile = document.getElementById('user-mobile').value;
        
        if (otp === '123456') {
            // Find user or create demo user
            let user = demoData.users.find(u => u.mobile === mobile);
            if (!user) {
                user = {
                    id: Date.now(),
                    name: 'Demo User',
                    mobile: mobile,
                    email: 'demo@example.com',
                    state: 'Demo State',
                    user_type: 'user'
                };
            }
            
            currentUser = user;
            currentUserType = 'user';
            showToast('Login successful!', 'success');
            
            // Small delay to ensure DOM is ready
            setTimeout(() => {
                showDashboard();
            }, 100);
            
        } else {
            showToast('Invalid OTP. Please try again.', 'error');
        }
    }
}

function handleAdminLogin(event) {
    event.preventDefault();
    
    const username = document.getElementById('admin-username').value.trim();
    const password = document.getElementById('admin-password').value.trim();
    
    console.log('Admin login attempt:', { username, password }); // Debug log
    
    if (username === 'admin' && password === 'admin') {
        currentUser = {
            id: 'admin',
            name: 'System Administrator',
            email: 'admin@upiguard.com',
            user_type: 'admin'
        };
        currentUserType = 'admin';
        showToast('Admin login successful!', 'success');
        
        // Small delay to ensure DOM is ready
        setTimeout(() => {
            showDashboard();
        }, 100);
    } else {
        console.log('Login failed for:', { username, password }); // Debug log
        showToast('Invalid admin credentials. Use admin/admin', 'error');
    }
}

function logout() {
    currentUser = null;
    currentUserType = 'user';
    otpSent = false;
    
    // Reset forms
    document.getElementById('user-login-form').reset();
    document.getElementById('admin-login-form').reset();
    document.getElementById('otp-section').classList.add('d-none');
    document.getElementById('user-login-submit').textContent = 'Send OTP';
    
    showToast('Logged out successfully', 'success');
    showPage('home');
}

// Dashboard Functions
function loadUserDashboard() {
    if (!currentUser) {
        console.log('No current user found');
        return;
    }
    
    console.log('Loading user dashboard for:', currentUser);
    
    // Update user info
    const userNameEl = document.getElementById('user-name');
    const profileNameEl = document.getElementById('profile-name');
    const profileMobileEl = document.getElementById('profile-mobile');
    
    if (userNameEl) userNameEl.textContent = currentUser.name;
    if (profileNameEl) profileNameEl.textContent = currentUser.name;
    if (profileMobileEl) profileMobileEl.textContent = '+91 ' + currentUser.mobile;
    
    // Load user transactions
    loadUserTransactions();
}

function loadUserTransactions() {
    const tbody = document.getElementById('user-transactions');
    if (!tbody) {
        console.log('Transaction table body not found');
        return;
    }
    
    const userTransactions = demoData.transactions.filter(t => 
        t.sender === currentUser.name || t.receiver === currentUser.name
    );
    
    console.log('Loading transactions:', userTransactions);
    
    tbody.innerHTML = userTransactions.map(transaction => {
        const riskLevel = getRiskLevel(transaction.fraud_probability);
        const riskColor = getRiskColor(riskLevel);
        
        return `
            <tr>
                <td><code>${transaction.id}</code></td>
                <td>${transaction.receiver}</td>
                <td class="transaction-amount">${formatCurrency(transaction.amount)}</td>
                <td><span class="${getStatusClass(transaction.status)}">${transaction.status}</span></td>
                <td><span class="risk-${riskLevel}">${riskLevel.toUpperCase()}</span></td>
                <td>${formatDateTime(transaction.timestamp)}</td>
            </tr>
        `;
    }).join('');
}

function loadAdminDashboard() {
    console.log('Loading admin dashboard');
    
    // Load all transactions for admin
    loadAdminTransactions();
    loadFraudAlerts();
    
    // Simulate live updates
    startLiveUpdates();
}

function loadAdminTransactions() {
    const tbody = document.getElementById('admin-transactions');
    if (!tbody) {
        console.log('Admin transaction table body not found');
        return;
    }
    
    tbody.innerHTML = demoData.transactions.map(transaction => {
        const riskLevel = getRiskLevel(transaction.fraud_probability);
        const riskPercentage = Math.round(transaction.fraud_probability * 100);
        
        return `
            <tr>
                <td><code>${transaction.id}</code></td>
                <td>${transaction.sender}</td>
                <td>${transaction.receiver}</td>
                <td class="transaction-amount">${formatCurrency(transaction.amount)}</td>
                <td>
                    <span class="risk-${riskLevel}">${riskPercentage}%</span>
                    <div class="risk-score-bar mt-1">
                        <div class="risk-score-fill ${riskLevel}" style="width: ${riskPercentage}%"></div>
                    </div>
                </td>
                <td><span class="${getStatusClass(transaction.status)}">${transaction.status}</span></td>
                <td>${formatDateTime(transaction.timestamp)}</td>
            </tr>
        `;
    }).join('');
}

function loadFraudAlerts() {
    const alertsContainer = document.getElementById('fraud-alerts');
    if (!alertsContainer) {
        console.log('Fraud alerts container not found');
        return;
    }
    
    const highRiskTransactions = demoData.transactions.filter(t => t.fraud_probability > 0.6);
    
    alertsContainer.innerHTML = highRiskTransactions.map(transaction => `
        <div class="fraud-alert-item">
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <h6 class="mb-1">High Risk Transaction</h6>
                    <p class="mb-1"><strong>${transaction.id}</strong></p>
                    <p class="mb-1">${formatCurrency(transaction.amount)} to ${transaction.receiver}</p>
                </div>
                <span class="badge bg-danger">${Math.round(transaction.fraud_probability * 100)}%</span>
            </div>
            <small class="fraud-alert-time">${formatDateTime(transaction.timestamp)}</small>
        </div>
    `).join('');
}

function startLiveUpdates() {
    // Simulate live transaction updates every 5 seconds
    setInterval(() => {
        if (currentUserType === 'admin' && !document.getElementById('admin-dashboard').classList.contains('d-none')) {
            // Add a new demo transaction occasionally
            if (Math.random() < 0.3) {
                addLiveTransaction();
            }
        }
    }, 5000);
}

function addLiveTransaction() {
    const senders = ['John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson'];
    const receivers = ['Merchant ABC', 'Store XYZ', 'Online Shop', 'Service Provider'];
    
    const newTransaction = {
        id: 'TXN' + Date.now().toString().substr(-6),
        sender: senders[Math.floor(Math.random() * senders.length)],
        receiver: receivers[Math.floor(Math.random() * receivers.length)],
        amount: Math.random() * 10000,
        status: Math.random() > 0.8 ? 'BLOCKED' : 'SUCCESS',
        fraud_probability: Math.random(),
        timestamp: new Date().toISOString().replace('T', ' ').substr(0, 19),
        type: 'P2M'
    };
    
    // Add to beginning of transactions array
    demoData.transactions.unshift(newTransaction);
    
    // Reload admin transactions
    loadAdminTransactions();
    
    // Show notification for high risk transactions
    if (newTransaction.fraud_probability > 0.7) {
        showToast(`High risk transaction detected: ${newTransaction.id}`, 'warning');
        loadFraudAlerts();
    }
}

// Payment Functions
function showPaymentForm() {
    const modal = new bootstrap.Modal(document.getElementById('paymentModal'));
    modal.show();
    
    // Reset form
    document.getElementById('payment-form').reset();
    document.getElementById('fraud-analysis').classList.add('d-none');
    document.getElementById('fraud-result').classList.add('d-none');
    document.getElementById('payment-submit').textContent = 'Analyze & Pay';
    document.getElementById('payment-submit').className = 'btn btn--primary';
    document.getElementById('payment-submit').disabled = false;
    fraudAnalysisInProgress = false;
}

function handlePayment(event) {
    event.preventDefault();
    
    if (fraudAnalysisInProgress) return;
    
    const recipient = document.getElementById('payment-recipient').value;
    const amount = parseFloat(document.getElementById('payment-amount').value);
    const description = document.getElementById('payment-description').value;
    
    if (!recipient || !amount || amount <= 0) {
        showToast('Please fill in all required fields', 'error');
        return;
    }
    
    // Start fraud analysis
    startFraudAnalysis(recipient, amount, description);
}

function startFraudAnalysis(recipient, amount, description) {
    fraudAnalysisInProgress = true;
    
    // Show analysis section
    document.getElementById('fraud-analysis').classList.remove('d-none');
    document.getElementById('fraud-result').classList.add('d-none');
    document.getElementById('payment-submit').disabled = true;
    
    // Simulate progress
    let progress = 0;
    const progressBar = document.querySelector('#fraud-analysis .progress-bar');
    
    const progressInterval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress > 100) progress = 100;
        
        progressBar.style.width = progress + '%';
        
        if (progress >= 100) {
            clearInterval(progressInterval);
            setTimeout(() => {
                completeFraudAnalysis(recipient, amount, description);
            }, 500);
        }
    }, 200);
}

function completeFraudAnalysis(recipient, amount, description) {
    // Calculate fraud probability based on demo scenarios
    let fraudProbability = Math.random() * 0.3; // Base low risk
    let riskFactors = [];
    
    // High amount transaction
    if (amount > 25000) {
        fraudProbability += 0.4;
        riskFactors.push('High transaction amount');
    }
    
    // Late night transaction
    const hour = new Date().getHours();
    if (hour < 6 || hour > 22) {
        fraudProbability += 0.2;
        riskFactors.push('Unusual time');
    }
    
    // Unknown recipient
    if (!demoData.users.some(u => u.mobile === recipient || u.name.includes(recipient))) {
        fraudProbability += 0.15;
        riskFactors.push('Unknown recipient');
    }
    
    // Rapid transaction (simulate)
    if (Math.random() < 0.2) {
        fraudProbability += 0.3;
        riskFactors.push('Rapid consecutive transactions');
    }
    
    fraudProbability = Math.min(fraudProbability, 0.95);
    
    const riskLevel = getRiskLevel(fraudProbability);
    const riskPercentage = Math.round(fraudProbability * 100);
    
    // Show result
    document.getElementById('fraud-analysis').classList.add('d-none');
    document.getElementById('fraud-result').classList.remove('d-none');
    
    const fraudAlert = document.getElementById('fraud-alert');
    const fraudTitle = document.getElementById('fraud-title');
    const fraudMessage = document.getElementById('fraud-message');
    const riskScore = document.getElementById('risk-score');
    const riskFactorsEl = document.getElementById('risk-factors');
    
    // Set risk score and factors
    riskScore.textContent = riskPercentage + '%';
    riskFactorsEl.textContent = riskFactors.length ? riskFactors.join(', ') : 'Normal transaction pattern';
    
    if (riskLevel === 'low') {
        fraudAlert.className = 'alert alert-fraud-low';
        fraudTitle.textContent = '✅ Transaction Approved';
        fraudMessage.textContent = 'This transaction appears safe and has been approved for processing.';
        document.getElementById('payment-submit').textContent = 'Complete Payment';
        document.getElementById('payment-submit').className = 'btn btn-success';
        
    } else if (riskLevel === 'medium') {
        fraudAlert.className = 'alert alert-fraud-medium';
        fraudTitle.textContent = '⚠️ Transaction Warning';
        fraudMessage.textContent = 'This transaction has medium risk. Please verify the recipient details before proceeding.';
        document.getElementById('payment-submit').textContent = 'Proceed with Caution';
        document.getElementById('payment-submit').className = 'btn btn-warning';
        
    } else {
        fraudAlert.className = 'alert alert-fraud-high';
        fraudTitle.textContent = '🚫 Transaction Blocked';
        fraudMessage.textContent = 'This transaction has been blocked due to high fraud risk. Please contact customer support if this is a legitimate transaction.';
        document.getElementById('payment-submit').textContent = 'Transaction Blocked';
        document.getElementById('payment-submit').className = 'btn btn-danger';
        document.getElementById('payment-submit').disabled = true;
        
        // Show blocked notification
        showToast('Transaction blocked due to high fraud risk!', 'error');
    }
    
    // Create transaction record
    const newTransaction = {
        id: 'TXN' + Date.now().toString().substr(-6),
        sender: currentUser.name,
        receiver: recipient,
        amount: amount,
        status: riskLevel === 'high' ? 'BLOCKED' : (riskLevel === 'medium' ? 'WARNING' : 'SUCCESS'),
        fraud_probability: fraudProbability,
        timestamp: new Date().toISOString().replace('T', ' ').substr(0, 19),
        type: 'P2P'
    };
    
    // Add to transactions
    demoData.transactions.unshift(newTransaction);
    
    fraudAnalysisInProgress = false;
    document.getElementById('payment-submit').disabled = false;
    
    // If approved, complete the transaction after a short delay
    if (riskLevel !== 'high') {
        setTimeout(() => {
            if (riskLevel === 'low') {
                showToast('Payment completed successfully!', 'success');
            } else {
                showToast('Payment completed with warning. Monitor for unusual activity.', 'warning');
            }
            
            // Close modal and refresh dashboard
            bootstrap.Modal.getInstance(document.getElementById('paymentModal')).hide();
            if (currentUserType === 'user') {
                loadUserTransactions();
            }
        }, 2000);
    }
}

function showTransactionHistory() {
    // Scroll to transaction history section
    const historySection = document.querySelector('#user-dashboard .card:last-child');
    if (historySection) {
        historySection.scrollIntoView({ behavior: 'smooth' });
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM loaded, initializing app...');
    
    // Login form handlers
    document.getElementById('user-login-form').addEventListener('submit', handleUserLogin);
    document.getElementById('admin-login-form').addEventListener('submit', handleAdminLogin);
    
    // Payment form handler
    document.getElementById('payment-form').addEventListener('submit', handlePayment);
    
    // Initialize with home page
    showPage('home');
    
    // Generate demo OTP
    document.getElementById('demo-otp').textContent = '123456';
    
    console.log('App initialized successfully');
});

// Make functions globally available
window.showPage = showPage;
window.showDashboard = showDashboard;
window.switchLoginType = switchLoginType;
window.logout = logout;
window.showPaymentForm = showPaymentForm;
window.showTransactionHistory = showTransactionHistory;