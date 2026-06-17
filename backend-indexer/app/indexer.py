import asyncio
import json
import psycopg2
from web3 import Web3

# 1. Connect to our local Hardhat blockchain network
w3 = Web3(Web3.HTTPProvider("http://127.0.0.1:8545"))

# 2. Establish a persistent connection to our local PostgreSQL database
db_connection = psycopg2.connect(
    dbname="settlement_db",
    user="system_admin",
    password="SecureSettlement123!",
    host="127.0.0.1",
    port="5432"
)
db_cursor = db_connection.cursor()
print("Connected to PostgreSQL Database successfully! 🐘")

# 3. Configure Smart Contract parameters
contract_address = "0x5FbDB2315678afecb367f032d93F642f64180aa3"
abi_path = "../smart-contracts/artifacts/contracts/EscrowSettlement.sol/EscrowSettlement.json"
with open(abi_path, "r") as file:
    contract_json = json.load(file)
    abi = contract_json["abi"]

contract = w3.eth.contract(address=contract_address, abi=abi)

def save_deal_to_database(deal_id, buyer, seller, amount_eth):
    try:
        # Write our SQL statement to safely log the transaction data
        sql_query = """
        INSERT INTO deals (deal_id, buyer_address, seller_address, amount_eth, status)
        VALUES (%s, %s, %s, %s, 'LOCKED')
        ON CONFLICT (deal_id) DO NOTHING;
        """
        db_cursor.execute(sql_query, (deal_id, buyer, seller, amount_eth))
        db_connection.commit() # Commit writes the data permanently to disk
        print(f"🎉 Successfully indexed Deal #{deal_id} directly into PostgreSQL!")
    except Exception as error:
        db_connection.rollback()
        print(f"❌ Database Insertion Error: {error}")

async def watch_blockchain_events(poll_interval):
    print("Listening for Digital Safebox events... 👀")
    deal_created_filter = contract.events.DealCreated.create_filter(from_block="latest")

    while True:
        for event in deal_created_filter.get_new_entries():
            deal_id = event['args']['dealId']
            buyer = event['args']['buyer']
            seller = event['args']['seller']
            amount_wei = event['args']['amount']
            
            amount_eth = w3.from_wei(amount_wei, 'ether')

            print(f"\n🚨 [NEW BLOCKCHAIN TRANSACTION DETECTED] Deal ID: {deal_id}")
            
            # Fire our database function to write the event to disk
            save_deal_to_database(deal_id, buyer, seller, amount_eth)

        await asyncio.sleep(poll_interval)

if __name__ == "__main__":
    asyncio.run(watch_blockchain_events(2))
