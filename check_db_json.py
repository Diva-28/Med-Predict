import mysql.connector
import json
import os

try:
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="pass123",
        database="medassist_db"
    )
    cursor = conn.cursor(dictionary=True)
    
    data = {}
    
    cursor.execute("SELECT id, name, role, email FROM users")
    data['users'] = cursor.fetchall()

    cursor.execute("SELECT * FROM appointments")
    data['appointments'] = cursor.fetchall()
    
    # Convert datetime to string for JSON
    for appt in data['appointments']:
        if 'date_time' in appt and appt['date_time']:
            appt['date_time'] = str(appt['date_time'])
            
    output_path = r'c:\Users\kanimozhi\Downloads\MedPredict-main\MedPredict-main\Downloads\medicalproject\db_data.json'
    with open(output_path, 'w') as f:
        json.dump(data, f, indent=2)
        
    cursor.close()
    conn.close()
    print(f"Success: Data written to {output_path}")
except Exception as e:
    print(f"Error: {e}")
