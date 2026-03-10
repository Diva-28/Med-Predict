from database import SessionLocal
import models
import json

def verify():
    db = SessionLocal()
    try:
        # Check User
        user = db.query(models.User).filter(models.User.email == "patient@medassist.com").first()
        if not user:
            print("FAILED: Patient not found in DB")
            return

        print(f"SUCCESS: Found user {user.name} in database.")
        print(f"DB Phone: {user.phone}")
        print(f"DB Role: {user.role}")
        
        # Check Profile
        profile = user.profile
        if profile:
            print(f"SUCCESS: Found profile. DOB: {profile.dob}, Vitals: {profile.heart_rate} bpm")
        
        # Check Records
        records = db.query(models.MedicalRecord).filter(models.MedicalRecord.patient_id == user.id).all()
        print(f"SUCCESS: Found {len(records)} medical records in DB.")
        for r in records:
            print(f" - [{r.date}] {r.title}")

    finally:
        db.close()

if __name__ == "__main__":
    verify()
