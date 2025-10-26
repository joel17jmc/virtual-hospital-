// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// State
let currentUrgency = 'medium';

// Tab Navigation
document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        
        // Update nav buttons
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        // Update tab content
        document.querySelectorAll('.tab-content').forEach(tab => tab.classList.remove('active'));
        document.getElementById(tabId).classList.add('active');
    });
});

// Blood Donation Section
document.querySelectorAll('.urgency-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.urgency-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentUrgency = btn.dataset.urgency;
    });
});

document.getElementById('bloodDonorForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const bloodGroup = document.getElementById('bloodGroup').value;
    const location = document.getElementById('location').value;
    
    try {
        const response = await fetch(`${API_BASE_URL}/blood-donors`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                blood_group: bloodGroup,
                location: location,
                urgency: currentUrgency
            })
        });
        
        const data = await response.json();
        displayBloodDonors(data);
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to find donors. Please check if the backend server is running.');
    }
});

function displayBloodDonors(data) {
    const resultsDiv = document.getElementById('donorResults');
    resultsDiv.style.display = 'block';
    
    let html = `<h3 style="margin-bottom: 1rem; color: #1f2937;">Found ${data.total_count} compatible ${data.blood_group} donors near ${data.location}!</h3>`;
    
    data.donors.forEach(donor => {
        html += `
            <div class="donor-card">
                <div class="donor-info">
                    <h4>${donor.name}</h4>
                    <p>Distance: ${donor.distance} | Last Donation: ${donor.last_donation}</p>
                </div>
                ${donor.verified ? '<span class="verified-badge">✓ Verified</span>' : ''}
            </div>
        `;
    });
    
    resultsDiv.innerHTML = html;
}

// Appointments Section
document.getElementById('appointmentForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = {
        department: document.getElementById('department').value,
        doctor: document.getElementById('doctor').value,
        date: document.getElementById('appointmentDate').value,
        time: document.getElementById('appointmentTime').value,
        patient_name: document.getElementById('patientName').value,
        phone: document.getElementById('phone').value
    };
    
    try {
        const response = await fetch(`${API_BASE_URL}/appointments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        displayAppointmentConfirmation(data);
    } catch (error) {
        console.error('Error:', error);
        alert('Failed to book appointment. Please check if the backend server is running.');
    }
});

function displayAppointmentConfirmation(data) {
    const confirmDiv = document.getElementById('appointmentConfirmation');
    confirmDiv.style.display = 'block';
    
    confirmDiv.innerHTML = `
        <h3>✅ Appointment Confirmed!</h3>
        <p><strong>Appointment ID:</strong> ${data.appointment_id}</p>
        <p><strong>Department:</strong> ${data.department}</p>
        <p><strong>Doctor:</strong> ${data.doctor}</p>
        <p><strong>Date:</strong> ${data.date}</p>
        <p><strong>Time:</strong> ${data.time}</p>
        <p><strong>Patient:</strong> ${data.patient_name}</p>
        <p style="margin-top: 1rem; color: #15803d;">A confirmation SMS has been sent to ${data.phone}</p>
    `;
    
    document.getElementById('appointmentForm').reset();
}

// Scan Analysis Section
const scanUploadArea = document.getElementById('scanUploadArea');
const scanFileInput = document.getElementById('scanFileInput');

scanUploadArea.addEventListener('click', () => scanFileInput.click());

scanFileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Show loading
    document.getElementById('scanLoading').style.display = 'flex';
    document.getElementById('scanResults').style.display = 'none';
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch(`${API_BASE_URL}/scan-analysis`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        setTimeout(() => {
            document.getElementById('scanLoading').style.display = 'none';
            displayScanResults(data);
        }, 2000);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('scanLoading').style.display = 'none';
        alert('Failed to analyze scan. Please check if the backend server is running.');
    }
});

function displayScanResults(data) {
    const resultsDiv = document.getElementById('scanResults');
    resultsDiv.style.display = 'block';
    
    let findingsHtml = '';
    data.findings.forEach(finding => {
        const iconClass = finding.severity === 'normal' ? 'fa-check-circle' : 'fa-exclamation-circle';
        const iconColor = finding.severity === 'normal' ? '#16a34a' : '#d97706';
        findingsHtml += `
            <div class="finding-item ${finding.severity}">
                <i class="fas ${iconClass}" style="color: ${iconColor};"></i>
                <span>${finding.text}</span>
            </div>
        `;
    });
    
    resultsDiv.innerHTML = `
        <div class="result-success">
            <h3>Analysis Complete</h3>
            <p>Scan Type: ${data.scan_type}</p>
            <p style="font-size: 0.875rem; color: #6b7280; margin-top: 0.5rem;">Confidence: ${data.confidence}</p>
        </div>
        
        <div class="findings-list">
            <h4 style="margin-bottom: 0.75rem; color: #1f2937;">Findings:</h4>
            ${findingsHtml}
        </div>
        
        <div class="recommendation-box">
            <h4>Recommendation:</h4>
            <p style="color: #374151; font-size: 0.875rem;">${data.recommendation}</p>
        </div>
    `;
}

// Report Simplifier Section
const reportUploadArea = document.getElementById('reportUploadArea');
const reportFileInput = document.getElementById('reportFileInput');

reportUploadArea.addEventListener('click', () => reportFileInput.click());

reportFileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Show loading
    document.getElementById('reportLoading').style.display = 'flex';
    document.getElementById('reportResults').style.display = 'none';
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch(`${API_BASE_URL}/report-simplifier`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        setTimeout(() => {
            document.getElementById('reportLoading').style.display = 'none';
            displayReportResults(data);
        }, 1500);
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('reportLoading').style.display = 'none';
        alert('Failed to simplify report. Please check if the backend server is running.');
    }
});

function displayReportResults(data) {
    const resultsDiv = document.getElementById('reportResults');
    resultsDiv.style.display = 'block';
    
    let issuesHtml = '';
    data.key_issues.forEach(issue => {
        issuesHtml += `
            <li>
                <i class="fas fa-exclamation-circle" style="color: #d97706;"></i>
                ${issue}
            </li>
        `;
    });
    
    let lifestyleHtml = '';
    data.lifestyle_recommendations.forEach(rec => {
        lifestyleHtml += `
            <li>
                <i class="fas fa-check-circle" style="color: #16a34a;"></i>
                ${rec}
            </li>
        `;
    });
    
    resultsDiv.innerHTML = `
        <div class="summary-box">
            <h3>
                <i class="fas fa-brain"></i>
                Simplified Summary
            </h3>
            <div class="summary-text">${data.simplified}</div>
        </div>
        
        <div class="issues-box">
            <h4>Key Issues to Address:</h4>
            <ul>${issuesHtml}</ul>
        </div>
        
        <div class="lifestyle-box">
            <h4>Lifestyle Recommendations:</h4>
            <ul>${lifestyleHtml}</ul>
        </div>
    `;
}

// AI Chatbot Section
const chatInput = document.getElementById('chatInput');
const chatSendBtn = document.getElementById('chatSendBtn');
const chatMessages = document.getElementById('chatMessages');

chatSendBtn.addEventListener('click', sendMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

async function sendMessage() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    // Add user message
    addMessage(message, 'user');
    chatInput.value = '';
    
    try {
        const response = await fetch(`${API_BASE_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message })
        });
        
        const data = await response.json();
        
        // Add bot response
        setTimeout(() => {
            addMessage(data.response, 'bot');
        }, 500);
    } catch (error) {
        console.error('Error:', error);
        addMessage('Sorry, I\'m having trouble connecting. Please check if the backend server is running.', 'bot');
    }
}

function addMessage(text, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    
    if (type === 'bot') {
        messageDiv.innerHTML = `
            <div class="message-header">
                <i class="fas fa-heartbeat"></i>
                <span>AI Assistant</span>
            </div>
            <p>${text}</p>
        `;
    } else {
        messageDiv.innerHTML = `<p>${text}</p>`;
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Check backend health on load
window.addEventListener('load', async () => {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        const data = await response.json();
        console.log('Backend Status:', data.message);
    } catch (error) {
        console.warn('Backend server is not running. Please start the Flask server.');
    }
});