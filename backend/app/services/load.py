from datetime import datetime, timezone
from fastapi import HTTPException, status
from bson import ObjectId
from app.database.mongodb import get_database
from app.schemas.load import LoadRequestCreate, LoadRequestUpdate
from app.models.load import load_helper

async def populate_load_details(load_doc: dict, db) -> dict:
    """Lookup and append driver's name and customer's email to a load request document."""
    if not load_doc:
        return load_doc
        
    driver_id = load_doc.get("driverId")
    if driver_id:
        try:
            driver = await db.users.find_one({"_id": ObjectId(driver_id)})
            if driver:
                load_doc["driverName"] = driver["name"]
            else:
                load_doc["driverName"] = "Unknown Driver"
        except Exception:
            load_doc["driverName"] = "Unknown Driver"
    else:
        load_doc["driverName"] = None

    customer_id = load_doc.get("customerId")
    if customer_id:
        try:
            customer = await db.users.find_one({"_id": ObjectId(customer_id)})
            if customer:
                load_doc["customerEmail"] = customer["email"]
            else:
                load_doc["customerEmail"] = "unknown@loadlink.com"
        except Exception:
            load_doc["customerEmail"] = "unknown@loadlink.com"
    else:
        load_doc["customerEmail"] = None

    return load_doc

async def create_load_service(customer_id: str, data: LoadRequestCreate):
    """Create a new shipper load request."""
    db = get_database()
    
    load_dict = data.model_dump()
    load_dict["customerId"] = customer_id
    load_dict["status"] = "pending"
    load_dict["createdAt"] = datetime.now(timezone.utc)
    
    result = await db.load_requests.insert_one(load_dict)
    
    new_load = await db.load_requests.find_one({"_id": result.inserted_id})
    new_load = await populate_load_details(new_load, db)
    return load_helper(new_load)

async def get_all_loads_service():
    """Retrieve all load requests registered in the system (useful for drivers searching for open cargo)."""
    db = get_database()
    cursor = db.load_requests.find({})
    loads = await cursor.to_list(length=200)
    
    populated = []
    for l in loads:
        p = await populate_load_details(l, db)
        populated.append(load_helper(p))
    return populated

async def get_my_loads_service(customer_id: str):
    """Retrieve all load requests posted by the active customer."""
    db = get_database()
    cursor = db.load_requests.find({"customerId": customer_id})
    loads = await cursor.to_list(length=100)
    
    populated = []
    for l in loads:
        p = await populate_load_details(l, db)
        populated.append(load_helper(p))
    return populated

async def update_load_service(load_id: str, customer_id: str, data: LoadRequestUpdate):
    """Update cargo specifications for a load request, asserting active customer ownership."""
    db = get_database()
    
    try:
        oid = ObjectId(load_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid load identifier format."
        )

    load = await db.load_requests.find_one({"_id": oid})
    if not load:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cargo load request not found."
        )

    # Ownership check
    if str(load["customerId"]) != customer_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden. You do not own this cargo load request."
        )

    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    
    if update_data:
        # Enforce status values
        if "status" in update_data:
            update_data["status"] = update_data["status"].value
            
        await db.load_requests.update_one({"_id": oid}, {"$set": update_data})
        load = await db.load_requests.find_one({"_id": oid})

    load = await populate_load_details(load, db)
    return load_helper(load)

async def delete_load_service(load_id: str, customer_id: str):
    """Remove a load request, asserting active customer ownership."""
    db = get_database()
    
    try:
        oid = ObjectId(load_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid load identifier format."
        )

    load = await db.load_requests.find_one({"_id": oid})
    if not load:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cargo load request not found."
        )

    # Ownership check
    if str(load["customerId"]) != customer_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden. You do not own this cargo load request."
        )

    await db.load_requests.delete_one({"_id": oid})
    return {"message": f"Cargo load request {load_id} successfully deleted."}

async def get_driver_loads_service(driver_id: str):
    """Retrieve all load requests assigned to the active driver."""
    db = get_database()
    cursor = db.load_requests.find({"driverId": driver_id})
    loads = await cursor.to_list(length=100)
    
    populated = []
    for l in loads:
        p = await populate_load_details(l, db)
        populated.append(load_helper(p))
    return populated

async def complete_load_service(load_id: str, user_id: str):
    """Mark a cargo load request as completed, validating that either the customer or the assigned driver triggered it."""
    db = get_database()
    try:
        oid = ObjectId(load_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid load identifier format."
        )

    load = await db.load_requests.find_one({"_id": oid})
    if not load:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cargo load request not found."
        )

    # Permission check: must be either customerId or driverId
    is_customer = str(load["customerId"]) == user_id
    is_driver = str(load.get("driverId")) == user_id if load.get("driverId") else False

    if not (is_customer or is_driver):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access forbidden. You are not authorized to complete this cargo shipment."
        )

    await db.load_requests.update_one({"_id": oid}, {"$set": {"status": "completed"}})
    updated_load = await db.load_requests.find_one({"_id": oid})
    updated_load = await populate_load_details(updated_load, db)
    return load_helper(updated_load)
