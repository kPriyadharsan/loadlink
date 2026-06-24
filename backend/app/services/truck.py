from fastapi import HTTPException, status
from app.database.mongodb import get_database
from app.schemas.truck import TruckCreate, TruckUpdate
from app.models.truck import truck_helper

async def create_truck_service(driver_id: str, data: TruckCreate):
    """Register a new truck for the active driver, verifying unique truck number constraints."""
    db = get_database()
    
    # Assert a driver can only register one active truck console profile
    existing_truck = await db.trucks.find_one({"driverId": driver_id})
    if existing_truck:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A truck is already registered for this driver profile. Use PUT /truck/update to modify it."
        )

    # Assert truck number is unique globally
    unique_check = await db.trucks.find_one({"truckNumber": data.truckNumber.strip()})
    if unique_check:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="A vehicle with this truck number is already registered in the system."
        )

    # Insert document
    truck_dict = data.model_dump()
    truck_dict["truckNumber"] = data.truckNumber.strip()
    truck_dict["driverId"] = driver_id
    
    result = await db.trucks.insert_one(truck_dict)
    
    # Retrieve
    new_truck = await db.trucks.find_one({"_id": result.inserted_id})
    return truck_helper(new_truck)

async def get_my_truck_service(driver_id: str):
    """Retrieve the truck assigned to the active driver."""
    db = get_database()
    truck = await db.trucks.find_one({"driverId": driver_id})
    if not truck:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No vehicle registered under this driver profile."
        )
    return truck_helper(truck)

async def update_my_truck_service(driver_id: str, data: TruckUpdate):
    """Modify details of the driver's active vehicle."""
    db = get_database()
    
    # Verify truck exists
    truck = await db.trucks.find_one({"driverId": driver_id})
    if not truck:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No vehicle registered under this driver profile. Create one first."
        )

    # Clean update payload
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    
    if update_data:
        # If updating the truck number, verify it is unique
        if "truckNumber" in update_data:
            num = update_data["truckNumber"].strip()
            update_data["truckNumber"] = num
            conflict = await db.trucks.find_one({
                "truckNumber": num, 
                "driverId": {"$ne": driver_id}
            })
            if conflict:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="This truck number is already registered to another vehicle in the database."
                )

        await db.trucks.update_one({"_id": truck["_id"]}, {"$set": update_data})
        truck = await db.trucks.find_one({"_id": truck["_id"]})

    return truck_helper(truck)
