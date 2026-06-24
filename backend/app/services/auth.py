import random
from datetime import datetime, timezone
from fastapi import HTTPException, status
from bson import ObjectId
from app.database.mongodb import get_database
from app.schemas.user import UserRegister, UserLogin, UserUpdate
from app.models.user import user_helper
from app.utils.security import hash_password, verify_password, create_access_token

async def register_user_service(user_data: UserRegister):
    """Business service to register a user after verifying email uniqueness."""
    db = get_database()
    
    # Normalize email to lowercase
    email_normalized = user_data.email.lower()
    
    # Check if user already exists
    existing_user = await db.users.find_one({"email": email_normalized})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    # Prepare document for database
    hashed_pwd = hash_password(user_data.password)
    
    user_dict = {
        "name": user_data.name,
        "email": email_normalized,
        "phone": user_data.phone,
        "password": hashed_pwd,
        "role": user_data.role.value,
        "created_at": datetime.now(timezone.utc)
    }

    # Seed defaults based on role
    if user_data.role.value == "customer":
        user_dict["company"] = "Sarah Jenkins Logistics"
        user_dict["address"] = "1200 Logistics Blvd, Suite A, Atlanta, GA"
    elif user_data.role.value == "driver":
        user_dict["dotNumber"] = f"DOT-{random.randint(100000, 999999)}"
        user_dict["licenseClass"] = "Class A CDL"
        user_dict["experience"] = "6 Years"
        user_dict["rating"] = 4.9
        user_dict["company"] = ""
        user_dict["address"] = ""

    # Save to MongoDB
    result = await db.users.insert_one(user_dict)
    
    # Fetch inserted document
    new_user = await db.users.find_one({"_id": result.inserted_id})
    return user_helper(new_user)


async def login_user_service(login_data: UserLogin):
    """Business service to authenticate a user and issue a JWT token."""
    db = get_database()
    
    email_normalized = login_data.email.lower()
    
    # Fetch user by email
    user = await db.users.find_one({"email": email_normalized})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password credentials."
        )

    # Verify password match
    if not verify_password(login_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password credentials."
        )

    # Generate JWT access token using the user's ObjectId string
    access_token = create_access_token(subject=str(user["_id"]))
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user_helper(user)
    }

async def update_profile_service(user_id: str, data: UserUpdate):
    """Update profile fields for the authenticated user in MongoDB."""
    db = get_database()
    try:
        oid = ObjectId(user_id)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user identifier format."
        )

    # Clean update payload
    update_data = {k: v for k, v in data.model_dump().items() if v is not None}
    
    if update_data:
        await db.users.update_one({"_id": oid}, {"$set": update_data})
        
    user = await db.users.find_one({"_id": oid})
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User account not found."
        )
        
    return user_helper(user)
