from pydantic_settings import BaseSettings
from pydantic import Field
from typing import List, Optional

class Settings(BaseSettings):
    # MongoDB Configuration
    MONGO_URI: str = Field(default="mongodb://localhost:27017")
    MONGODB_DB_NAME: str = Field(default="loadlink")
    
    # JWT Token Configuration
    JWT_SECRET: str = Field(default="9a7c36a87b8d6f5c8e3d9201ba32c45e67f89012abcdef34567890abcdef1234")
    JWT_ALGORITHM: str = Field(default="HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=60)
    
    # CORS allowed URLs (supporting both FRONTEND_URL and CORS_ORIGINS)
    FRONTEND_URL: Optional[str] = None
    CORS_ORIGINS: Optional[str] = None

    @property
    def cors_origins(self) -> List[str]:
        url_string = self.FRONTEND_URL or self.CORS_ORIGINS or "http://localhost:5173,http://127.0.0.1:5173,https://loadlink-indol.vercel.app"
        return [origin.strip() for origin in url_string.split(",") if origin.strip()]

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"  # ignores extra environment fields

settings = Settings()
