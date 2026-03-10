import mysql.connector

def update_db_schema():
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='pass123',
            database='medassist_db'
        )
        cursor = conn.cursor()
        
        # Add columns if they don't exist
        try:
            cursor.execute("ALTER TABLE users ADD COLUMN latitude FLOAT")
            cursor.execute("ALTER TABLE users ADD COLUMN longitude FLOAT")
            print("Columns added.")
        except mysql.connector.Error as err:
            print(f"Columns might already exist: {err}")

        # Update mock locations (Bangalore coordinates)
        updates = [
            (12.9716, 77.5946, "patient@medassist.com"),
            (12.9724, 77.5951, "doctor@medassist.com"),
            (12.9719, 77.5937, "chen@medassist.com")
        ]

        for lat, lng, email in updates:
            cursor.execute("UPDATE users SET latitude = %s, longitude = %s WHERE email = %s", (lat, lng, email))
            print(f"Updated {email} with {lat}, {lng}")

        conn.commit()
        print("Live database updated successfully.")
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Error updating database: {e}")

if __name__ == "__main__":
    update_db_schema()
