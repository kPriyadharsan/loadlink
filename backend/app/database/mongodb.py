from motor.motor_asyncio import AsyncIOMotorClient
from app.config import settings

class Database:
    client: AsyncIOMotorClient = None
    db = None

db = Database()

async def connect_to_mongo():
    """Establish async connection to MongoDB via Motor client."""
    mongo_uri = settings.MONGO_URI
    db_name = settings.MONGODB_DB_NAME
    
    db.client = AsyncIOMotorClient(mongo_uri)
    db.db = db.client[db_name]

    
    try:
        # Validate connection via ping command
        await db.client.admin.command('ping')
        print(f"Successfully connected and validated MongoDB connection at {mongo_uri} (Database: {db_name})")
        
        # Initialize collections indexes
        await db.db.users.create_index("email", unique=True)
        await db.db.trucks.create_index("driverId", unique=True)
        await db.db.trucks.create_index("truckNumber", unique=True)
        await db.db.trips.create_index("driverId")
        await db.db.load_requests.create_index("customerId")
        await db.db.load_requests.create_index("driverId")
        print("MongoDB collection indexes verified/created successfully.")
    except Exception as e:
        print(f"WARNING: MongoDB connection validation failed. The database might be unreachable or credentials might be incorrect: {e}")
        print("The server will continue to run, but database operations will fail until connection parameters are corrected.")


async def close_mongo_connection():
    """Close MongoDB connection client."""
    if db.client:
        db.client.close()
        print("MongoDB client connection closed.")

def get_database():
    """Retrieve database instance."""
    return db.db

