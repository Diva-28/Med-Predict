from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import List

import models, schemas, auth_utils
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="MedAssist API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        from jose import jwt
        import os
        payload = jwt.decode(token, os.getenv("SECRET_KEY"), algorithms=[os.getenv("ALGORITHM")])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email)
    except Exception:
        raise credentials_exception
    user = db.query(models.User).filter(models.User.email == token_data.email).first()
    if user is None:
        raise credentials_exception
    return user

@app.post("/token", response_model=schemas.Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == form_data.username).first()
    if not user or not auth_utils.verify_password(form_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth_utils.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth_utils.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=schemas.User)
async def read_users_me(current_user: models.User = Depends(get_current_user)):
    return current_user

@app.put("/users/location")
async def update_location(location: schemas.LocationUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    current_user.latitude = location.latitude
    current_user.longitude = location.longitude
    db.commit()
    return {"status": "success"}

@app.get("/patient/profile", response_model=schemas.PatientProfile)
async def get_patient_profile(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != models.UserRole.patient:
        raise HTTPException(status_code=403, detail="Only patients can access profile")
    return current_user.profile

@app.get("/patient/vitals")
async def get_patient_vitals(current_user: models.User = Depends(get_current_user)):
    if current_user.role != models.UserRole.patient:
        raise HTTPException(status_code=403, detail="Access denied")
    profile = current_user.profile
    return {
        "blood_group": profile.blood_group,
        "weight": profile.weight,
        "height": profile.height,
        "age": profile.age
    }

@app.get("/patient/medical-records", response_model=List[schemas.MedicalRecord])
async def get_medical_records(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(models.MedicalRecord).filter(models.MedicalRecord.patient_id == current_user.id).all()

@app.get("/patient/prescriptions", response_model=List[schemas.Prescription])
async def get_prescriptions(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    results = db.query(models.Prescription, models.User.name).join(
        models.User, models.Prescription.doctor_id == models.User.id
    ).filter(models.Prescription.patient_id == current_user.id).all()
    
    prescriptions = []
    for p, doctor_name in results:
        p.doctor_name = doctor_name
        prescriptions.append(p)
    return prescriptions

@app.get("/appointments", response_model=List[schemas.Appointment])
async def get_appointments(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != models.UserRole.patient:
        raise HTTPException(status_code=403, detail="Access denied")
    
    results = db.query(models.Appointment, models.User.name, models.User.latitude, models.User.longitude).join(
        models.User, models.Appointment.doctor_id == models.User.id
    ).filter(models.Appointment.patient_id == current_user.id).all()
    
    appointments = []
    for a, doctor_name, lat, lng in results:
        a.doctor_name = doctor_name
        a.doctor_latitude = lat
        a.doctor_longitude = lng
        appointments.append(a)
    return appointments

@app.put("/patient/profile", response_model=schemas.PatientProfile)
async def update_patient_profile(profile_update: schemas.PatientProfileUpdate, user_update: schemas.UserUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != models.UserRole.patient:
        raise HTTPException(status_code=403, detail="Only patients can update profile")
    
    # Update User info
    if user_update.name: current_user.name = user_update.name
    if user_update.phone: current_user.phone = user_update.phone
    if user_update.avatar: current_user.avatar = user_update.avatar
    
    # Update Profile info
    profile = current_user.profile
    for var, value in vars(profile_update).items():
        if value is not None:
            setattr(profile, var, value)
    
    db.commit()
    db.refresh(profile)
    return profile

@app.post("/patient/medical-records", response_model=schemas.MedicalRecord)
async def create_medical_record(record: schemas.MedicalRecordCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    db_record = models.MedicalRecord(**record.dict(), patient_id=current_user.id)
    db.add(db_record)
    db.commit()
    db.refresh(db_record)
    return db_record

@app.patch("/appointments/{appointment_id}/status")
async def update_appointment_status(appointment_id: int, status: str, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    appointment = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    
    # Simple check: either patient or doctor of this appointment
    if current_user.id != appointment.patient_id and current_user.id != appointment.doctor_id:
        raise HTTPException(status_code=403, detail="Not authorized to update this appointment")
    
    if status in models.AppointmentStatus.__members__:
        appointment.status = models.AppointmentStatus[status]
    else:
        # If it's the exact string value
        appointment.status = status
        
    db.commit()
    return {"status": "success", "new_status": appointment.status}
