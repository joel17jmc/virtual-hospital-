from flask import Flask, request, jsonify
from flask_cors import CORS
from datetime import datetime
from flask import render_template
app = Flask(__name__)
@app.route('/')
def home():
    return render_template('index.html')

@app.route('/mri')
def mri():
    return render_template('mri.html')


if __name__ == "__main__":
    app.run(debug=True)

CORS(app)  # Enable CORS for frontend communication

# Mock database for blood donors
blood_donors = [
    {'name': 'Rajesh Kumar', 'blood_group': 'A+', 'location': 'Delhi', 'distance': '2.3 km', 'last_donation': '3 months ago', 'verified': True},
    {'name': 'Priya Sharma', 'blood_group': 'A+', 'location': 'Delhi', 'distance': '4.1 km', 'last_donation': '5 months ago', 'verified': True},
    {'name': 'Amit Patel', 'blood_group': 'O+', 'location': 'Delhi', 'distance': '6.8 km', 'last_donation': '2 months ago', 'verified': False},
    {'name': 'Sunita Verma', 'blood_group': 'B+', 'location': 'Mumbai', 'distance': '1.5 km', 'last_donation': '4 months ago', 'verified': True},
    {'name': 'Vikram Singh', 'blood_group': 'AB+', 'location': 'Bangalore', 'distance': '3.2 km', 'last_donation': '6 months ago', 'verified': True},
]

# ---------------------- ROUTES ----------------------

# ✅ Homepage route (Fix for 404)
@app.route('/')
def home():
    return """
    <h2>✅ MediCare AI Backend is running successfully!</h2>
    <p>Available API Endpoints:</p>
    <ul>
        <li>/api/chat</li>
        <li>/api/blood-donors</li>
        <li>/api/scan-analysis</li>
        <li>/api/report-simplifier</li>
        <li>/api/appointments</li>
        <li>/api/health</li>
    </ul>
    """

# AI Chatbot responses
def get_ai_chatbot_response(message):
    message_lower = message.lower()
    if 'appointment' in message_lower or 'book' in message_lower:
        return 'I can help you book an appointment. Please visit our "Appointments" section to schedule your visit. What department do you need?'
    elif 'blood' in message_lower or 'donate' in message_lower or 'donor' in message_lower:
        return 'For blood donation, please check our "Blood Donation" section. We can match you with nearby donors instantly!'
    elif 'scan' in message_lower or 'mri' in message_lower or 'xray' in message_lower or 'x-ray' in message_lower:
        return 'You can upload your scan in the "Scan Analysis" section. Our AI will analyze it within seconds and provide a detailed report.'
    elif 'report' in message_lower:
        return 'Upload your medical report in the "Report Simplifier" section, and I\'ll translate it into easy-to-understand language for you.'
    elif 'symptom' in message_lower or 'pain' in message_lower or 'fever' in message_lower or 'headache' in message_lower:
        return 'Based on your symptoms, I recommend consulting a doctor. Would you like to book an appointment or get emergency assistance?'
    elif 'emergency' in message_lower or 'urgent' in message_lower:
        return 'For emergencies, please call 108 immediately. If it\'s not life-threatening, I can help you book an urgent appointment.'
    elif 'hello' in message_lower or 'hi' in message_lower or 'hey' in message_lower:
        return 'Hello! I\'m your AI Healthcare Assistant. How can I help you today? You can ask about appointments, blood donation, scan analysis, or any health queries.'
    else:
        return 'I\'m here to help! You can ask about appointments, blood donation, scan analysis, report interpretation, or general health queries. What would you like to know?'

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    message = data.get('message', '')
    if not message:
        return jsonify({'error': 'Message is required'}), 400
    response = get_ai_chatbot_response(message)
    return jsonify({'response': response})

@app.route('/api/blood-donors', methods=['POST'])
def find_blood_donors():
    data = request.json
    blood_group = data.get('blood_group', '')
    location = data.get('location', '')
    urgency = data.get('urgency', 'medium')
    if not blood_group or not location:
        return jsonify({'error': 'Blood group and location are required'}), 400
    matching_donors = [d for d in blood_donors if d['blood_group'] == blood_group]
    matching_donors.sort(key=lambda x: float(x['distance'].split()[0]))
    return jsonify({
        'donors': matching_donors[:5],
        'total_count': len(matching_donors),
        'blood_group': blood_group,
        'location': location,
        'urgency': urgency
    })

@app.route('/api/scan-analysis', methods=['POST'])
def analyze_scan():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['file']
    analysis = {
        'scan_type': 'X-Ray Chest',
        'findings': [
            {'severity': 'normal', 'text': 'No abnormal masses detected'},
            {'severity': 'normal', 'text': 'Heart size within normal limits'},
            {'severity': 'warning', 'text': 'Mild pleural thickening in left lower lobe'}
        ],
        'recommendation': 'Minor pleural thickening detected. Recommend follow-up in 3 months. No immediate concerns.',
        'confidence': '94%',
        'analyzed_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }
    return jsonify(analysis)

@app.route('/api/report-simplifier', methods=['POST'])
def simplify_report():
    if 'file' not in request.files:
        return jsonify({'error': 'No file uploaded'}), 400
    file = request.files['file']
    simplified_report = {
        'simplified': '''Your blood test shows:

✓ Hemoglobin: Slightly low (11.2 g/dL)
✓ Sugar Level: Normal (95 mg/dL)
✓ Cholesterol: Borderline high (210 mg/dL)

Overall: Eat more leafy greens and reduce fried foods.''',
        'key_issues': ['Low Hemoglobin', 'Borderline Cholesterol'],
        'lifestyle_recommendations': [
            'Eat more spinach, dates, and pomegranate',
            'Reduce oil and butter intake',
            'Walk 30 minutes daily',
            'Drink 8 glasses of water daily'
        ],
        'follow_up_needed': True,
        'follow_up_period': '3 months',
        'analyzed_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }
    return jsonify(simplified_report)

@app.route('/api/appointments', methods=['POST'])
def book_appointment():
    data = request.json
    required_fields = ['department', 'doctor', 'date', 'time', 'patient_name', 'phone']
    for field in required_fields:
        if not data.get(field):
            return jsonify({'error': f'{field} is required'}), 400
    appointment = {
        'appointment_id': f'APT{datetime.now().strftime("%Y%m%d%H%M%S")}',
        'status': 'confirmed',
        'department': data['department'],
        'doctor': data['doctor'],
        'date': data['date'],
        'time': data['time'],
        'patient_name': data['patient_name'],
        'phone': data['phone'],
        'booked_at': datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    }
    return jsonify(appointment)

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({'status': 'healthy', 'message': 'MediCare AI Backend is running'})

# ---------------------- MAIN ENTRY ----------------------
if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
