# How to Run the MedPredict Application

This application consists of two main parts: a Patient Portal and a Doctor Portal, each with its own frontend and backend.

To run the full application, you will need to start four separate terminal sessions (one for each part).

---

## 1. Patient Portal - Backend

1. Open a new terminal.
2. Navigate to the patient app backend directory:
   ```bash
   cd c:\Users\kanimozhi\Downloads\MedPredict-main\MedPredict-main\Downloads\medicalproject\patient_app\backend
   ```
3. Run the FastAPI server using Uvicorn on port 8001:
   ```bash
   python -m uvicorn main:app --reload --port 8001
   ```

## 2. Patient Portal - Frontend

1. Open a new terminal.
2. Navigate to the patient app frontend directory:
   ```bash
   cd c:\Users\kanimozhi\Downloads\MedPredict-main\MedPredict-main\Downloads\medicalproject\patient_app\frontend
   ```
3. Run the React development server:
   ```bash
   npm run dev
   ```

---

## 3. Doctor Portal - Backend

1. Open a new terminal.
2. Navigate to the doctor app backend directory:
   ```bash
   cd c:\Users\kanimozhi\Downloads\MedPredict-main\MedPredict-main\Downloads\medicalproject\doctor_app\backend
   ```
3. Run the FastAPI server using Uvicorn on port 8002:
   ```bash
   python -m uvicorn main:app --reload --port 8002
   ```

## 4. Doctor Portal - Frontend

1. Open a new terminal.
2. Navigate to the doctor app frontend directory:
   ```bash
   cd c:\Users\kanimozhi\Downloads\MedPredict-main\MedPredict-main\Downloads\medicalproject\doctor_app\frontend
   ```
3. Run the React development server:
   ```bash
   npm run dev
   ```

---

*Note: Ensure you have the necessary dependencies installed for both Python (backend) and Node.js (frontend) before running these commands.*
