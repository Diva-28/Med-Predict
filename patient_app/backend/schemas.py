from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import date, datetime
from models import UserRole, RecordStatus, AppointmentStatus, PrescriptionStatus

class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: UserRole
    specialization: Optional[str] = None
    avatar: Optional[str] = None
    phone: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    avatar: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class LocationUpdate(BaseModel):
    latitude: float
    longitude: float

class PatientProfileBase(BaseModel):
    age: Optional[int] = None
    blood_group: Optional[str] = None
    height: Optional[str] = None
    weight: Optional[str] = None
    dob: Optional[date] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    heart_rate: Optional[int] = None
    blood_pressure: Optional[str] = None
    temperature: Optional[str] = None
class PatientProfile(PatientProfileBase):
    id: int
    user_id: int

    class Config:
        from_attributes = True

class PatientProfileUpdate(BaseModel):
    age: Optional[int] = None
    blood_group: Optional[str] = None
    height: Optional[str] = None
    weight: Optional[str] = None
    dob: Optional[date] = None
    allergies: Optional[str] = None
    chronic_conditions: Optional[str] = None
    heart_rate: Optional[int] = None
    blood_pressure: Optional[str] = None
    temperature: Optional[str] = None

class MedicalRecordBase(BaseModel):
    type: str
    title: str
    date: date
    provider: Optional[str] = None
    notes: Optional[str] = None
    file_url: Optional[str] = None
    status: RecordStatus = RecordStatus.Completed
    ai_summary: Optional[str] = None

class MedicalRecordCreate(MedicalRecordBase):
    pass

class MedicalRecord(MedicalRecordBase):
    id: int
    patient_id: int

    class Config:
        from_attributes = True

class AppointmentBase(BaseModel):
    doctor_id: int
    date_time: datetime
    type: Optional[str] = None
    status: AppointmentStatus = AppointmentStatus.Upcoming

class Appointment(AppointmentBase):
    id: int
    patient_id: int
    doctor_name: Optional[str] = None
    doctor_latitude: Optional[float] = None
    doctor_longitude: Optional[float] = None

    class Config:
        from_attributes = True

class PrescriptionBase(BaseModel):
    doctor_id: int
    medication_name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    status: PrescriptionStatus = PrescriptionStatus.Active

class Prescription(PrescriptionBase):
    id: int
    patient_id: int
    doctor_name: Optional[str] = None

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
