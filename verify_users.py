import mysql.connector

try:
    conn = mysql.connector.connect(
        host="localhost",
        user="root",
        password="pass123",
        database="medassist_db"
    )
    cursor = conn.cursor(dictionary=True)
    
    print("\n--- Users ---")
    cursor.execute("SELECT id, name, email, role FROM users")
    for row in cursor.fetchall():
        print(f"ID: {row['id']} | Name: {row['name']} | Email: {row['email']} | Role: {row['role']}")
        
    cursor.close()
    conn.close()
except Exception as e:
    print(f"Error: {e}")
