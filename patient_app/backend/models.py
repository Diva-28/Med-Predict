from sqlalchemy import Column, Integer, Float, String, Enum, ForeignKey, Text, Date, DateTime, Table, TIMESTAMP, func
from sqlalchemy.orm import relationship
from database import Base
import enum

class UserRole(str, enum.Enum):
    patient = "patient"
    doctor = "doctor"

class RecordStatus(str, enum.Enum):
    Completed = "Completed"
    Pending = "Pending"
    Scheduled = "Scheduled"

class AppointmentStatus(str, enum.Enum):
    Upcoming = "Upcoming"
    WaitingForDoctor = "WaitingForDoctor"
    Completed = "Completed"
    Cancelled = "Cancelled"

class PrescriptionStatus(str, enum.Enum):
    Active = "Active"
    Completed = "Completed"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(UserRole), nullable=False)
    specialization = Column(String(100), nullable=True)
    avatar = Column(String(255), nullable=True)
    phone = Column(String(20), nullable=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now())

    profile = relationship("PatientProfile", back_populates="user", uselist=False)
    medical_records = relationship("MedicalRecord", back_populates="patient")
    prescriptions = relationship("Prescription", foreign_keys="Prescription.patient_id", back_populates="patient")
    appointments_as_patient = relationship("Appointment", foreign_keys="Appointment.patient_id", back_populates="patient")
    appointments_as_doctor = relationship("Appointment", foreign_keys="Appointment.doctor_id", back_populates="doctor")

class PatientProfile(Base):
    __tablename__ = "patient_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    age = Column(Integer)
    blood_group = Column(String(10))
    height = Column(String(10))
    weight = Column(String(10))
    dob = Column(Date, nullable=True)
    allergies = Column(Text)
    chronic_conditions = Column(Text)
    heart_rate = Column(Integer, nullable=True)
    blood_pressure = Column(String(20), nullable=True)
    temperature = Column(String(10), nullable=True)

    user = relationship("User", back_populates="profile")

class MedicalRecord(Base):
    __tablename__ = "medical_records"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(50), nullable=False)
    title = Column(String(255), nullable=False)
    date = Column(Date, nullable=False)
    provider = Column(String(255))
    notes = Column(Text)
    file_url = Column(String(255))
    status = Column(Enum(RecordStatus), default=RecordStatus.Completed)
    ai_summary = Column(Text)

    patient = relationship("User", back_populates="medical_records")

class Appointment(Base):
    __tablename__ = "appointments"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    date_time = Column(DateTime, nullable=False)
    type = Column(String(50))
    status = Column(Enum(AppointmentStatus), default=AppointmentStatus.Upcoming)

    patient = relationship("User", foreign_keys=[patient_id], back_populates="appointments_as_patient")
    doctor = relationship("User", foreign_keys=[doctor_id], back_populates="appointments_as_doctor")

class Prescription(Base):
    __tablename__ = "prescriptions"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    doctor_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    medication_name = Column(String(100), nullable=False)
    dosage = Column(String(50))
    frequency = Column(String(50))
    start_date = Column(Date)
    end_date = Column(Date)
    status = Column(Enum(PrescriptionStatus), default=PrescriptionStatus.Active)

    patient = relationship("User", foreign_keys=[patient_id], back_populates="prescriptions")
