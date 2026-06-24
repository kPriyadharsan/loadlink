from fastapi import HTTPException, status
from bson import ObjectId
from app.database.mongodb import get_database
from app.models.truck import truck_helper
from app.models.load import load_helper
from app.services.load import populate_load_details


def normalize_location(location: str) -> str:
    """Normalize location string for robust route matching."""
    if not location:
        return ""
    # Remove spacing around commas and convert to lower case
    return ",".join([part.strip().lower() for part in location.split(",")])

async def get_matching_recommendations_service(driver_id: str):
    """Business logic to match available pending loads with the driver's active vehicle."""
    db = get_database()

    # 1. Fetch active truck for driver
    truck = await db.trucks.find_one({"driverId": driver_id})
    if not truck:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No vehicle registered under this driver profile. Create one first."
        )

    truck_data = truck_helper(truck)
    truck_capacity = truck_data["capacity"]
    truck_curr = normalize_location(truck_data["currentLocation"])
    truck_dest = normalize_location(truck_data["destination"])

    # Calculate dynamically remaining available capacity based on active in-transit trips
    active_loads_cursor = db.load_requests.find({
        "driverId": driver_id,
        "status": "in-transit"
    })
    active_loads = await active_loads_cursor.to_list(length=100)
    occupied_weight = sum(int(l.get("weight", 0)) for l in active_loads)
    available_capacity = max(0, truck_capacity - occupied_weight)

    # 2. Fetch all pending loads
    cursor = db.load_requests.find({"status": "pending"})
    pending_loads = await cursor.to_list(length=300)

    recommendations = []

    for load in pending_loads:
        load_data = load_helper(load)
        load_weight = load_data["weight"]
        load_pickup = normalize_location(load_data["pickupLocation"])
        load_drop = normalize_location(load_data["dropLocation"])

        # Enforce strict matching rules:
        # Rule 1: Pickup Location matches Truck Current Location
        pickup_matches = (load_pickup == truck_curr)
        if not pickup_matches:
            continue

        # Rule 2: Drop Location matches Truck Destination
        drop_matches = (load_drop == truck_dest)
        if not drop_matches:
            continue

        # Rule 3: Weight <= Available Capacity
        if load_weight > available_capacity:
            continue

        # Calculate Match Percentage based on cargo weight utilization of the remaining available capacity
        # Avoid division by zero
        if available_capacity > 0:
            weight_ratio = load_weight / available_capacity
        else:
            weight_ratio = 0
            
        utilization_pct = int(weight_ratio * 100)
        # Match percentage scales between 80% (low utilization) and 100% (high utilization) for perfect route matches
        score = 80 + int(weight_ratio * 20)
        
        # Include truck details with computed dynamic availableCapacity for the UI
        truck_details_with_capacity = {
            **truck_data,
            "availableCapacity": available_capacity
        }

        reasons = [
            f"Perfect origin ({truck_data['currentLocation']}) and destination ({truck_data['destination']}) route match.",
            f"Fills {utilization_pct}% of your vehicle's remaining available capacity ({available_capacity:,} kg)."
        ]
        recommendations.append({
            "load": load_data,
            "truck": truck_details_with_capacity,
            "matchPercentage": score,
            "reasons": reasons
        })

    # Sort recommendations by matchPercentage descending
    recommendations.sort(key=lambda x: x["matchPercentage"], reverse=True)
    return recommendations

async def accept_matching_load_service(driver_id: str, load_id: str):
    """Business logic to assign an available cargo load request to a driver's vehicle."""
    db = get_database()

    # 1. Fetch active truck for driver (confirming they have a truck and it is active)
    truck = await db.trucks.find_one({"driverId": driver_id})
    if not truck:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No vehicle registered under this driver profile. Create one first."
        )

    if truck.get("status") == "maintenance":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot accept cargo shipments. Your vehicle is marked under maintenance."
        )

    # 2. Fetch load request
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

    # 3. Validation checks
    if load["status"] != "pending":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cargo shipment is no longer available. It has already been assigned."
        )

    if load["weight"] > truck["capacity"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cargo weight exceeds your vehicle's registered capacity."
        )

    # 4. Assign load request to the driver
    await db.load_requests.update_one(
        {"_id": oid},
        {"$set": {
            "status": "in-transit",
            "driverId": driver_id
        }}
    )

    # Retrieve updated document
    updated_load = await db.load_requests.find_one({"_id": oid})
    updated_load = await populate_load_details(updated_load, db)
    return load_helper(updated_load)

async def release_matching_load_service(driver_id: str, load_id: str):
    """Release an assigned cargo load request, returning it back to pending status."""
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

    if load.get("driverId") != driver_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to release this cargo shipment."
        )

    if load["status"] != "in-transit":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only in-transit cargo shipments can be released."
        )

    await db.load_requests.update_one(
        {"_id": oid},
        {"$set": {"status": "pending"}, "$unset": {"driverId": ""}}
    )

    # Retrieve updated document
    updated_load = await db.load_requests.find_one({"_id": oid})
    updated_load = await populate_load_details(updated_load, db)
    return load_helper(updated_load)

