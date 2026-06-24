from pydantic import BaseModel
from typing import List
from app.schemas.load import LoadRequestResponse
from app.schemas.truck import TruckResponse

class MatchingRecommendationResponse(BaseModel):
    load: LoadRequestResponse
    truck: TruckResponse
    matchPercentage: int
    reasons: List[str]
