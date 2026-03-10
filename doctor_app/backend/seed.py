from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models, auth_utils
from datetime import datetime, date

def seed_db():
    # Drop and recreate tables to ensure schema updates are applied
    models.Base.metadata.drop_all(bind=engine)
    models.Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    
    # Check if we already have users
    if db.query(models.User).first():
        print("Database already seeded.")
        return

    # 1. Create Users
    patient = models.User(
        name="Sarah Johnson",
        email="patient@medassist.com",
        password_hash=auth_utils.get_password_hash("patient123"),
        role=models.UserRole.patient,
        avatar="https://images.unsplash.com/photo-1544005313-94ddf0286df2",
        phone="+1 (555) 987-6543"
    )
    
    doctor1 = models.User(
        name="Dr. Emily Smith",
        email="doctor@medassist.com",
        password_hash=auth_utils.get_password_hash("doctor123"),
        role=models.UserRole.doctor,
        specialization="Cardiology",
        avatar="https://images.unsplash.com/photo-1559839734-2b71ea197ec2",
        phone="+1 (555) 000-1111"
    )

    doctor2 = models.User(
        name="Dr. Michael Chen",
        email="chen@medassist.com",
        password_hash=auth_utils.get_password_hash("doctor123"),
        role=models.UserRole.doctor,
        specialization="Internal Medicine",
        avatar="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d",
        phone="+1 (555) 000-2222"
    )

    db.add_all([patient, doctor1, doctor2])
    db.commit()
    db.refresh(patient)
    db.refresh(doctor1)
    db.refresh(doctor2)

    # 2. Patient Profile
    profile = models.PatientProfile(
        user_id=patient.id,
        age=45,
        blood_group="O+",
        height="5'8\"",
        weight="145 lbs",
        dob=date(1989, 10, 24),
        allergies="Penicillin, Peanuts",
        chronic_conditions="Hypertension (Controlled)",
        heart_rate=72,
        blood_pressure="120/80",
        temperature="98.6"
    )
    db.add(profile)

    # 3. Medical Records
    records = [
        models.MedicalRecord(
            patient_id=patient.id,
            type="Doctor Visit",
            title="Annual Physical Examination",
            date=date(2026, 1, 5),
            provider="Dr. Michael Chen",
            notes="Comprehensive annual health checkup including vital signs assessment.",
            status=models.RecordStatus.Completed
        ),
        models.MedicalRecord(
            patient_id=patient.id,
            type="Lab Report",
            title="Complete Blood Count (CBC)",
            date=date(2025, 12, 28),
            provider="HealthLab Diagnostics",
            notes="Routine blood work to assess overall health status.",
            status=models.RecordStatus.Completed
        )
    ]
    db.add_all(records)

    # 4. Appointments
    appointments = [
        models.Appointment(
            patient_id=patient.id,
            doctor_id=doctor1.id,
            date_time=datetime(2026, 1, 12, 10, 0),
            type="Video Call",
            status=models.AppointmentStatus.Upcoming
        ),
        models.Appointment(
            patient_id=patient.id,
            doctor_id=doctor2.id,
            date_time=datetime(2026, 1, 15, 14, 30),
            type="In-Person",
            status=models.AppointmentStatus.Upcoming
        )
    ]
    db.add_all(appointments)

    # 5. Prescriptions
    prescriptions = [
        models.Prescription(
            patient_id=patient.id,
            doctor_id=doctor1.id,
            medication_name="Lisinopril",
            dosage="10mg",
            frequency="Daily",
            start_date=date(2025, 10, 1),
            status=models.PrescriptionStatus.Active
        )
    ]
    db.add_all(prescriptions)

    db.commit()
    print("Database seeded successfully!")

if __name__ == "__main__":
    seed_db()
