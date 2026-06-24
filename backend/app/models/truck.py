from typing import Dict, Any

def truck_helper(truck: Dict[str, Any]) -> Dict[str, Any]:
    """Convert a raw MongoDB truck document to a serializable dictionary."""
    return {
        "id": str(truck["_id"]),
        "driverId": str(truck["driverId"]),
        "truckNumber": truck["truckNumber"],
        "truckType": truck["truckType"],
        "capacity": truck["capacity"],
        "currentLocation": truck["currentLocation"],
        "destination": truck["destination"],
        "status": truck["status"]
    }
