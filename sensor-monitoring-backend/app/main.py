"""
Main FastAPI Application
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
from app.config import settings
from app.database import init_db
from app.mqtt_subscriber import mqtt_subscriber
from app.routers import sensor_data, alerts

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Application lifespan manager
    Handles startup and shutdown events
    """
    # Startup
    logger.info("Starting FastAPI Sensor Monitoring Application")
    
    # Initialize database
    try:
        init_db()
        logger.info("Database initialized successfully")
    except Exception as e:
        logger.error(f"Failed to initialize database: {e}")
        raise
    
    # Start MQTT subscriber
    try:
        mqtt_subscriber.start()
        logger.info("MQTT subscriber started successfully")
    except Exception as e:
        logger.error(f"Failed to start MQTT subscriber: {e}")
        # Don't fail startup if MQTT is not available
        logger.warning("Application started without MQTT connection")
    
    yield
    
    # Shutdown
    logger.info("Shutting down application")
    mqtt_subscriber.stop()
    logger.info("Application shutdown complete")


# Create FastAPI application
app = FastAPI(
    title="IoT Sensor Monitoring API",
    description="Real-time sensor data monitoring with MQTT integration and alerting system",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(sensor_data.router)
app.include_router(alerts.router)


@app.get("/")
async def root():
    """Root endpoint - API health check"""
    return {
        "message": "IoT Sensor Monitoring API",
        "status": "running",
        "version": "1.0.0",
        "mqtt_connected": mqtt_subscriber.is_connected,
        "monitored_topics": len(settings.mqtt_topics_list)
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "mqtt_connected": mqtt_subscriber.is_connected,
        "database": "connected"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.APP_HOST,
        port=settings.APP_PORT,
        reload=True,
        log_level="info"
    )
