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
    cursor.execute("SELECT id, name, role FROM users")
    for row in cursor.fetchall():
        print(row)

    print("\n--- Appointments ---")
    cursor.execute("SELECT * FROM appointments")
    for row in cursor.fetchall():
        print(row)
        
    cursor.close()
    conn.close()
except Exception as e:
    print(f"Error: {e}")
