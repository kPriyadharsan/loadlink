from typing import Dict, Any

def user_helper(user: Dict[str, Any]) -> Dict[str, Any]:
    """Convert a raw MongoDB user document dict to a clean serializable dictionary."""
    return {
        "id": str(user["_id"]),
        "name": user["name"],
        "email": user["email"],
        "phone": user.get("phone", ""),
        "role": user["role"],
        "company": user.get("company", ""),
        "address": user.get("address", ""),
        "dotNumber": user.get("dotNumber"),
        "licenseClass": user.get("licenseClass"),
        "experience": user.get("experience"),
        "rating": user.get("rating"),
        "created_at": user.get("created_at")
    }

