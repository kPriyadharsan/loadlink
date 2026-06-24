from fastapi import HTTPException, status
from app.database.mongodb import get_database
from app.schemas.trip import TripCreate
from app.models.trip import trip_helper

async def create_trip_service(driver_id: str, data: TripCreate):
    """Create a new trip route record for the active driver."""
    db = get_database()
    
    # Optional check: verify driver exists or has registered a truck before making trips
    truck_check = await db.trucks.find_one({"driverId": driver_id})
    if not truck_check:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You must register a truck profile before creating shipping trips."
        )

    # Insert document
    trip_dict = data.model_dump()
    trip_dict["driverId"] = driver_id
    
    result = await db.trips.insert_one(trip_dict)
    
    # Retrieve
    new_trip = await db.trips.find_one({"_id": result.inserted_id})
    return trip_helper(new_trip)

async def get_my_trips_service(driver_id: str):
    """Retrieve all trip routes registered under the active driver."""
    db = get_database()
    cursor = db.trips.find({"driverId": driver_id})
    trips = await cursor.to_list(length=100)
    return [trip_helper(t) for t in trips]
