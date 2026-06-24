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
        origins = []
        if self.FRONTEND_URL:
            origins.extend([o.strip() for o in self.FRONTEND_URL.split(",") if o.strip()])
        if self.CORS_ORIGINS:
            origins.extend([o.strip() for o in self.CORS_ORIGINS.split(",") if o.strip()])
        
        # Always allow standard development and production environments
        default_origins = [
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "https://loadlink-indol.vercel.app"
        ]
        for origin in default_origins:
            if origin not in origins:
                origins.append(origin)
        return origins

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"  # ignores extra environment fields

settings = Settings()
