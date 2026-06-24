from fastapi import APIRouter, status, Depends
from app.schemas.user import UserRegister, UserLogin, UserResponse, LoginResponse, UserUpdate
from app.services.auth import register_user_service, login_user_service, update_profile_service
from app.utils.security import get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post(
    "/register", 
    response_model=UserResponse, 
    status_code=status.HTTP_201_CREATED,
    summary="Register new user account",
    description="Registers a new Shipper (Customer) or Carrier (Driver) account in the system database."
)
async def register_user(user_data: UserRegister):
    return await register_user_service(user_data)

@router.post(
    "/login", 
    response_model=LoginResponse, 
    status_code=status.HTTP_200_OK,
    summary="User authentication login",
    description="Authenticates credentials and returns a signed JWT access token for authorization headers."
)
async def login_user(login_data: UserLogin):
    return await login_user_service(login_data)

@router.get(
    "/profile", 
    response_model=UserResponse,
    summary="Get active user profile",
    description="Returns profile details of the authenticated user based on JWT headers."
)
async def get_profile(current_user: dict = Depends(get_current_user)):
    return current_user

@router.put(
    "/profile", 
    response_model=UserResponse,
    summary="Update active user profile",
    description="Updates fields of the authenticated user. Active JWT authorization required."
)
async def update_profile(
    data: UserUpdate, 
    current_user: dict = Depends(get_current_user)
):
    return await update_profile_service(current_user["id"], data)
