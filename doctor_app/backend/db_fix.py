import mysql.connector

def update_passwords():
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='pass123',
            database='medassist_db'
        )
        cursor = conn.cursor()
        
        # doctor123 hash
        shared_hash = "$2b$12$twDU.6cygJ6YCOsH2Bv9L.f8T6u/lK.id/bRRhzPx4N3kcDOi5O.O"
        # patient123 hash (same as doctor123 for simplicity in this dev environment)
        patient_hash = "$2b$12$twDU.6cygJ6YCOsH2Bv9L.f8T6u/lK.id/bRRhzPx4N3kcDOi5O.O"
        # Dr Chen specific hash
        chen_hash = "$2b$12$M1C20BxmEK1Ib1R8D6wDbu1V9R7Mpj20dM8oFNRGjM6hT/Oa3eXye"

        updates = [
            ("doctor@medassist.com", shared_hash),
            ("patient@medassist.com", patient_hash),
            ("chen@medassist.com", chen_hash)
        ]

        for email, pwd_hash in updates:
            cursor.execute("UPDATE users SET password_hash = %s WHERE email = %s", (pwd_hash, email))
            print(f"Updated {email}")

        conn.commit()
        print("Successfully updated database hashes")
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    update_passwords()
