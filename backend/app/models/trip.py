from typing import Dict, Any

def trip_helper(trip: Dict[str, Any]) -> Dict[str, Any]:
    """Convert a raw MongoDB trip document to a serializable dictionary."""
    return {
        "id": str(trip["_id"]),
        "driverId": str(trip["driverId"]),
        "source": trip["source"],
        "destination": trip["destination"],
        "departureDate": trip["departureDate"],
        "availableCapacity": trip["availableCapacity"]
    }
