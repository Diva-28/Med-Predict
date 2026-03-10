import mysql.connector

def update_db():
    try:
        conn = mysql.connector.connect(
            host='localhost',
            user='root',
            password='pass123',
            database='medassist_db'
        )
        cursor = conn.cursor()
        
        doctor_hash = "$2b$12$GA5A7TAy73udSBFJVEr5xuLR3bRdIHOjpnRJj89Z.64eqgnT4xfPG"
        patient_hash = "$2b$12$Vv0Y6SqIMfJ/E237F8990eWpf5yT4eE511Lyrt/7KAKKesHvHEzS2"

        updates = [
            ("doctor@medassist.com", doctor_hash),
            ("patient@medassist.com", patient_hash),
            ("chen@medassist.com", doctor_hash)
        ]

        for email, pwd_hash in updates:
            cursor.execute("UPDATE users SET password_hash = %s WHERE email = %s", (pwd_hash, email))
            print(f"Updated {email}")

        conn.commit()
        print("Live database updated successfully.")
        cursor.close()
        conn.close()
    except Exception as e:
        print(f"Error updating database: {e}")

if __name__ == "__main__":
    update_db()
