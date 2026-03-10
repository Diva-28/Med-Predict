import mysql.connector

def verify_db():
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='pass123',
            database='medassist_db'
        )
        cursor = conn.cursor()
        cursor.execute("SELECT id, name, email, password_hash, role FROM users")
        rows = cursor.fetchall()
        print("--- Users in Database ---")
        for row in rows:
            print(f"ID: {row[0]}, Name: {row[1]}, Email: {row[2]}, Role: {row[4]}")
            print(f"Hash: {row[3]}")
            print("-" * 20)
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    verify_db()
