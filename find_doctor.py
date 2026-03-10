import mysql.connector

try:
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="pass123",
        database="medassist_db"
    )
    cursor = conn.cursor(dictionary=True)
    
    email = "doctor@medassist.com"
    print(f"\n--- Searching for {email} ---")
    cursor.execute("SELECT id, name, email, role FROM users WHERE email = %s", (email,))
    row = cursor.fetchone()
    if row:
        print(f"FOUND: ID: {row['id']} | Name: {row['name']} | Email: {row['email']} | Role: {row['role']}")
    else:
        print("NOT FOUND")
        
    cursor.close()
    conn.close()
except Exception as e:
    print(f"Error: {e}")
