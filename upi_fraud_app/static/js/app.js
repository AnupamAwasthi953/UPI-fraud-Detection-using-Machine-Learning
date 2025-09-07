// UPI Guard JavaScript Functions

// Fraud detection simulation
function simulateFraudCheck(amount, receiverMobile) {
    // Show scanning animation
    const payButton = document.getElementById('payBtn');
    if (payButton) {
        payButton.innerHTML = '<span class="fraud-loading"></span> Analyzing transaction...';
        payButton.disabled = true;
    }

    // Simulate API delay
    setTimeout(() => {
        // This would be replaced with actual API call in production
        const fraudProbability = Math.random();

        if (fraudProbability > 0.7) {
            showFraudAlert('High risk transaction detected! This payment has been blocked for your security.', 'danger');
        } else if (fraudProbability > 0.3) {
            showFraudAlert('Medium risk detected. Please verify the recipient details.', 'warning');
        } else {
            showFraudAlert('Transaction approved. Payment processed successfully.', 'success');
        }

        // Reset button
        if (payButton) {
            payButton.innerHTML = '<i class="fas fa-paper-plane"></i> Pay & Detect Fraud';
            payButton.disabled = false;
        }
    }, 3000);
}

// Show fraud detection alert
function showFraudAlert(message, type) {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} alert-dismissible fade show`;
    alertDiv.innerHTML = `
        <strong>${type === 'danger' ? 'FRAUD DETECTED!' : type === 'warning' ? 'WARNING!' : 'SUCCESS!'}</strong> ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;

    const container = document.querySelector('.container');
    if (container) {
        container.insertBefore(alertDiv, container.firstChild);

        // Auto-hide after 5 seconds
        setTimeout(() => {
            alertDiv.remove();
        }, 5000);
    }
}

// Format currency input
function formatCurrency(input) {
    let value = input.value.replace(/[^\d.]/g, '');
    if (value) {
        input.value = parseFloat(value).toFixed(2);
    }
}

// Validate mobile number
function validateMobile(mobile) {
    const mobileRegex = /^[6-9]\d{9}$/;
    return mobileRegex.test(mobile);
}

// Real-time fraud risk calculator
function calculateFraudRisk(amount, time, frequency) {
    let risk = 0;

    // Amount-based risk
    if (amount > 10000) risk += 0.3;
    else if (amount < 1) risk += 0.2;

    // Time-based risk (late night transactions)
    const hour = new Date().getHours();
    if (hour >= 22 || hour <= 5) risk += 0.2;

    // Frequency-based risk
    if (frequency > 10) risk += 0.2;

    return Math.min(risk, 1.0);
}

// Initialize tooltips and popovers
document.addEventListener('DOMContentLoaded', function() {
    // Initialize Bootstrap tooltips
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    const tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Add click handlers for demo functionality
    const demoButtons = document.querySelectorAll('.btn-demo');
    demoButtons.forEach(button => {
        button.addEventListener('click', function(e) {
            e.preventDefault();
            alert('This is a demo feature. In a production environment, this would connect to real UPI APIs.');
        });
    });

    // Auto-format currency inputs
    const currencyInputs = document.querySelectorAll('input[type="number"][step="0.01"]');
    currencyInputs.forEach(input => {
        input.addEventListener('blur', function() {
            formatCurrency(this);
        });
    });

    // Mobile number validation
    const mobileInputs = document.querySelectorAll('input[type="tel"]');
    mobileInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value && !validateMobile(this.value)) {
                this.classList.add('is-invalid');
                showFraudAlert('Please enter a valid Indian mobile number', 'warning');
            } else {
                this.classList.remove('is-invalid');
            }
        });
    });
});

// Export functions for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        simulateFraudCheck,
        showFraudAlert,
        calculateFraudRisk,
        validateMobile
    };
}