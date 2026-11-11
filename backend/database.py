import os
from pymongo import MongoClient
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# ─── MONGODB ATLAS CONFIGURATION ──────────────────────────────────────────────
DEFAULT_MONGO_URI = (
    "mongodb+srv://admin:admin@mongo.s2gflbj.mongodb.net/orivianlabs?retryWrites=true&w=majority&appName=mongo"
)
MONGO_URI = os.getenv("MONGODB_URI", os.getenv("MONGO_URI", DEFAULT_MONGO_URI))
MONGO_DB_NAME = os.getenv("MONGODB_DB_NAME", os.getenv("MONGO_DB_NAME", "orivianlabs"))

mongo_client = None

def get_mongo_db():
    global mongo_client
    if mongo_client is None:
        try:
            mongo_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
        except Exception as e:
            print("[mongodb] Connection initialization error:", e)
            return None
    try:
        return mongo_client[MONGO_DB_NAME]
    except Exception as e:
        print("[mongodb] Failed to access database:", e)
        return None

# ─── SQLALCHEMY / SQLITE COMPATIBILITY ────────────────────────────────────────
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./learnhub.db")

connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    echo=False
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
