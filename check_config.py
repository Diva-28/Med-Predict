import sqlite3
import os

# The backend uses SQLAlchemy with DATABASE_URL
# Let's check .env for the database type
# Based on my previous experience with this repo, it often uses SQLite or MySQL.
# The database_setup.sql uses MySQL syntax (CREATE TABLE, etc.)
# But sometimes the local dev uses SQLite. 
# Looking at database.py, it uses SQLALCHEMY_DATABASE_URL from .env.

def check_env():
    env_path = "c:/Users/kanimozhi/Downloads/MedPredict-main/MedPredict-main/Downloads/medicalproject/patient_app/backend/.env"
    if os.path.exists(env_path):
        with open(env_path, 'r') as f:
            print(f"Env: {f.read()}")

check_env()
