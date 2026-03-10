from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from sqlalchemy.orm import Session
from datetime import timedelta
from typing import List
from pydantic import BaseModel
import os
from dotenv import load_dotenv

# Load .env file explicitly — must be before any os.getenv() calls
load_dotenv()

import models, schemas, auth_utils
from database import engine, get_db

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="MedAssist API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with your frontend URL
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


@app.get("/doctor/patients", response_model=List[schemas.User])
async def get_doctor_patients(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != models.UserRole.doctor:
        raise HTTPException(status_code=403, detail="Only doctors can access this")
    return db.query(models.User).filter(models.User.role == models.UserRole.patient).all()


@app.get("/doctor/patients/{patient_id}", response_model=schemas.User)
async def get_patient_by_id(patient_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != models.UserRole.doctor:
        raise HTTPException(status_code=403, detail="Access denied")
    patient = db.query(models.User).filter(models.User.id == patient_id, models.User.role == models.UserRole.patient).first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
    return patient


@app.get("/doctor/patients/{patient_id}/profile", response_model=schemas.PatientProfile)
async def get_patient_profile(patient_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != models.UserRole.doctor:
        raise HTTPException(status_code=403, detail="Access denied")
    profile = db.query(models.PatientProfile).filter(models.PatientProfile.user_id == patient_id).first()
    if not profile:
        raise HTTPException(status_code=404, detail="Profile not found")
    return profile


@app.get("/doctor/patients/{patient_id}/medical-records", response_model=List[schemas.MedicalRecord])
async def get_patient_medical_records(patient_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != models.UserRole.doctor:
        raise HTTPException(status_code=403, detail="Access denied")
    return db.query(models.MedicalRecord).filter(models.MedicalRecord.patient_id == patient_id).all()


@app.get("/doctor/patients/{patient_id}/prescriptions", response_model=List[schemas.Prescription])
async def get_patient_prescriptions(patient_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != models.UserRole.doctor:
        raise HTTPException(status_code=403, detail="Access denied")
    return db.query(models.Prescription).filter(models.Prescription.patient_id == patient_id).all()


@app.get("/appointments", response_model=List[schemas.Appointment])
async def get_appointments(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != models.UserRole.doctor:
        raise HTTPException(status_code=403, detail="Access denied")

    results = db.query(models.Appointment, models.User.name).join(
        models.User, models.Appointment.patient_id == models.User.id
    ).filter(models.Appointment.doctor_id == current_user.id).all()

    appointments = []
    for a, patient_name in results:
        a.patient_name = patient_name
        appointments.append(a)
    return appointments


@app.patch("/appointments/{appointment_id}/status")
async def update_appointment_status(
    appointment_id: int,
    status: str,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    appointment = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    if current_user.id != appointment.patient_id and current_user.id != appointment.doctor_id:
        raise HTTPException(status_code=403, detail="Not authorized to update this appointment")

    if status in models.AppointmentStatus.__members__:
        appointment.status = models.AppointmentStatus[status]
    else:
        appointment.status = status

    db.commit()
    return {"status": "success", "new_status": appointment.status}


# ─────────────────────────────────────────────────────────────────────────────
#  TWILIO – SMS & Voice Call Integration
# ─────────────────────────────────────────────────────────────────────────────

class SMSRequest(BaseModel):
    to_number: str       # E.164 format e.g. "+919876543210"
    message: str
    patient_name: str = ""


class CallRequest(BaseModel):
    to_number: str       # E.164 format e.g. "+919876543210"
    message: str         # Spoken via TwiML automated voice
    patient_name: str = ""


def get_twilio_client():
    """Returns a configured Twilio REST client."""
    try:
        from twilio.rest import Client as TwilioClient
    except ImportError:
        raise HTTPException(
            status_code=500,
            detail="Twilio SDK not installed. Run: pip install twilio"
        )
    account_sid = os.getenv("TWILIO_ACCOUNT_SID", "")
    auth_token  = os.getenv("TWILIO_AUTH_TOKEN", "")
    if not account_sid or account_sid.startswith("ACxxx"):
        raise HTTPException(
            status_code=503,
            detail="Twilio credentials not configured. Update TWILIO_ACCOUNT_SID / TWILIO_AUTH_TOKEN in backend/.env"
        )
    return TwilioClient(account_sid, auth_token)


# ─── Twilio error cleaner ─────────────────────────────────────────────────────
import re as _re

def clean_twilio_error(exc: Exception) -> str:
    """Strip ANSI escape codes from Twilio exception messages and return
    a human-friendly string that is safe to show in the UI."""
    raw = str(exc)
    # Remove ANSI colour codes (e.g. \x1b[31m or ESC[49m)
    clean = _re.sub(r'(\x1b|\033|\\x1b)\[[0-9;]*m', '', raw)
    # Trim repeated whitespace / newlines
    clean = ' '.join(clean.split())

    # Friendly overrides for common Twilio trial errors
    if 'unverified' in clean.lower() or '21219' in clean:
        return (
            "This number is NOT verified on your Twilio trial account. "
            "Go to console.twilio.com → Phone Numbers → Verified Caller IDs "
            "and add this number before calling or texting it."
        )
    if 'not a valid phone number' in clean.lower() or '21211' in clean:
        return "Invalid phone number format. Use E.164 format with country code, e.g. +918939488465"
    if 'authenticate' in clean.lower() or '20003' in clean:
        return "Twilio authentication failed. Check your TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in backend/.env."
    if 'insufficient funds' in clean.lower():
        return "Your Twilio account has insufficient funds. Please top up at twilio.com."
    return clean


@app.post("/twilio/send-sms")
async def send_sms(
    body: SMSRequest,
    current_user: models.User = Depends(get_current_user)
):
    """Send an SMS message to a patient from the doctor's Twilio phone number."""
    if current_user.role != models.UserRole.doctor:
        raise HTTPException(status_code=403, detail="Only doctors can send SMS")

    client = get_twilio_client()
    from_number = os.getenv("TWILIO_PHONE_NUMBER", "").replace(" ", "")
    clean_to = body.to_number.replace(" ", "")  # ensure E.164 – no spaces

    try:
        msg = client.messages.create(
            body=body.message,
            from_=from_number,
            to=clean_to
        )
        return {
            "success": True,
            "sid": msg.sid,
            "status": msg.status,
            "to": body.to_number,
            "message": f"SMS sent to {body.patient_name or body.to_number}"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=clean_twilio_error(e))


@app.post("/twilio/make-call")
async def make_call(
    body: CallRequest,
    current_user: models.User = Depends(get_current_user)
):
    """Initiate a voice call to a patient; automated TwiML speaks the doctor's message."""
    if current_user.role != models.UserRole.doctor:
        raise HTTPException(status_code=403, detail="Only doctors can initiate calls")

    client = get_twilio_client()
    from_number = os.getenv("TWILIO_PHONE_NUMBER", "").replace(" ", "")
    clean_to = body.to_number.replace(" ", "")  # ensure E.164 – no spaces

    # Sanitise message for XML
    safe_msg = (
        body.message
        .replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )
    patient_label = body.patient_name or "the patient"
    twiml = f"""<?xml version="1.0" encoding="UTF-8"?>
<Response>
  <Say voice="Polly.Joanna" language="en-US">
    Hello, this is an automated message from MedAssist for {patient_label}.
    {safe_msg}
    This message was sent by your doctor through the MedAssist portal.
    Thank you. Goodbye.
  </Say>
</Response>"""

    try:
        call = client.calls.create(
            twiml=twiml,
            from_=from_number,
            to=clean_to
        )
        return {
            "success": True,
            "sid": call.sid,
            "status": call.status,
            "to": clean_to,
            "message": f"Call initiated to {body.patient_name or clean_to}"
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=clean_twilio_error(e))


@app.get("/twilio/call-status/{call_sid}")
async def get_call_status(
    call_sid: str,
    current_user: models.User = Depends(get_current_user)
):
    """Fetch the live status of an ongoing or completed call."""
    if current_user.role != models.UserRole.doctor:
        raise HTTPException(status_code=403, detail="Access denied")
    client = get_twilio_client()
    try:
        call = client.calls(call_sid).fetch()
        return {"sid": call.sid, "status": call.status, "duration": call.duration}
    except Exception as e:
        raise HTTPException(status_code=400, detail=clean_twilio_error(e))
