from typing import Dict, Any

def load_helper(load: Dict[str, Any]) -> Dict[str, Any]:
    """Convert a raw MongoDB load request document to a serializable dictionary."""
    return {
        "id": str(load["_id"]),
        "customerId": str(load["customerId"]),
        "pickupLocation": load["pickupLocation"],
        "dropLocation": load["dropLocation"],
        "materialType": load["materialType"],
        "trailerType": load["trailerType"],
        "weight": load["weight"],
        "budget": load["budget"],
        "status": load["status"],
        "createdAt": load["createdAt"],
        "driverId": str(load["driverId"]) if load.get("driverId") else None,
        "driverName": load.get("driverName"),
        "customerEmail": load.get("customerEmail")
    }

