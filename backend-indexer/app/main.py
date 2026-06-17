from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import psycopg2
from pydantic import BaseModel
from typing import List

app = FastAPI(title="Blockchain Settlement API Gateway")

# Enable CORS (Cross-Origin Resource Sharing)
# This allows our future frontend website to communicate with this backend API securely
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, change this to your specific website URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration database connection details
DB_PARAMS = {
    "dbname": "settlement_db",
    "user": "system_admin",
    "password": "SecureSettlement123!",
    "host": "127.0.0.1",
    "port": "5432"
}

# Define what a Deal looks like when we send it out as JSON data
class DealResponse(BaseModel):
    deal_id: int
    buyer_address: str
    seller_address: str
    amount_eth: float
    status: str

@app.get("/")
def read_root():
    return {"message": "Welcome to the Blockchain Settlement System API Gateway! 🚀"}

@app.get("/api/deals", response_model=List[DealResponse])
def get_all_deals():
    """Fetches every indexed transaction record directly from PostgreSQL"""
    connection = psycopg2.connect(**DB_PARAMS)
    cursor = connection.cursor()
    
    query = "SELECT deal_id, buyer_address, seller_address, amount_eth, status FROM deals ORDER BY deal_id DESC;"
    cursor.execute(query)
    records = cursor.fetchall()
    
    cursor.close()
    connection.close()
    
    # Format the raw database query rows into structured JSON profiles
    deals_list = []
    for row in records:
        deals_list.append(
            DealResponse(
                deal_id=row[0],
                buyer_address=row[1],
                seller_address=row[2],
                amount_eth=float(row[3]),
                status=row[4]
            )
        )
    return deals_list
