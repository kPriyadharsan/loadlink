from fastapi import APIRouter, Depends, status
from typing import List
from app.schemas.matching import MatchingRecommendationResponse
from app.schemas.load import LoadRequestResponse
from app.services.matching import get_matching_recommendations_service, accept_matching_load_service, release_matching_load_service
from app.utils.security import require_driver_role

router = APIRouter(prefix="/matching", tags=["Cargo Route Matching"])

@router.get(
    "/recommendations", 
    response_model=List[MatchingRecommendationResponse], 
    status_code=status.HTTP_200_OK,
    summary="Get cargo load recommendations",
    description="Analyzes registered empty-return truck coordinates against pending cargo consignments, returning prioritized recommendations with match scores. Active JWT Driver authorization required."
)
async def get_recommendations(
    current_user: dict = Depends(require_driver_role)
):
    return await get_matching_recommendations_service(current_user["id"])

@router.post(
    "/accept/{load_id}", 
    response_model=LoadRequestResponse, 
    status_code=status.HTTP_200_OK,
    summary="Accept recommended cargo dispatch",
    description="Assigns the cargo load request to the authenticated driver and changes its status to in-transit. Active JWT Driver authorization required."
)
async def accept_load(
    load_id: str,
    current_user: dict = Depends(require_driver_role)
):
    return await accept_matching_load_service(current_user["id"], load_id)

@router.post(
    "/release/{load_id}", 
    response_model=LoadRequestResponse, 
    status_code=status.HTTP_200_OK,
    summary="Release active cargo dispatch",
    description="Releases the cargo load request back to pending and removes driver assignment. Active JWT Driver authorization required."
)
async def release_load(
    load_id: str,
    current_user: dict = Depends(require_driver_role)
):
    return await release_matching_load_service(current_user["id"], load_id)

