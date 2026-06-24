from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.database.mongodb import connect_to_mongo, close_mongo_connection
from app.routers import auth, truck, trip, load, matching
from app.config import settings

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup actions
    await connect_to_mongo()
    yield
    # Shutdown actions
    await close_mongo_connection()

app = FastAPI(
    title="Loadlink API",
    description="Scalable async FastAPI backend for Loadlink logistics cargo sharing operations",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
origins = settings.cors_origins

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



from fastapi.responses import JSONResponse
from pymongo.errors import PyMongoError

# Register exception handler for database errors to return clean CORS-compliant responses
@app.exception_handler(PyMongoError)
async def pymongo_exception_handler(request, exc: PyMongoError):
    print(f"Database exception caught: {exc}")
    return JSONResponse(
        status_code=503,
        content={"detail": "Database connection or authentication error. Please verify your Atlas credentials in .env."},
    )

# Register routers
app.include_router(auth.router)
app.include_router(truck.router)
app.include_router(trip.router)
app.include_router(load.router)
app.include_router(matching.router)

@app.get("/", tags=["Health Check"])
async def health():
    """Verify backend api is responsive and online."""
    return {
        "status": "online",
        "service": "Loadlink API Backend",
        "version": "1.0.0"
    }

@app.get("/raise-error")
async def raise_error():
    raise ValueError("Test unhandled exception")

from pymongo.errors import ConnectionFailure

@app.get("/raise-pymongo")
async def raise_pymongo():
    raise ConnectionFailure("Simulated MongoDB connection failure")



