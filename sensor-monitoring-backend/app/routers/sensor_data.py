"""
API Router for Sensor Data endpoints
"""
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app.models import SensorData
from app.schemas import SensorDataResponse, PaginatedResponse, LatestReadingsResponse
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/sensor-data", tags=["Sensor Data"])


@router.get("/latest", response_model=List[LatestReadingsResponse])
async def get_latest_readings(db: Session = Depends(get_db)):
    """
    Get latest sensor reading for each topic
    Returns the most recent data point per topic
    """
    try:
        # Subquery to get the latest timestamp for each topic
        subquery = (
            db.query(
                SensorData.topic,
                func.max(SensorData.timestamp).label('max_timestamp')
            )
            .group_by(SensorData.topic)
            .subquery()
        )
        
        # Join to get full records for latest readings
        latest_readings = (
            db.query(SensorData)
            .join(
                subquery,
                (SensorData.topic == subquery.c.topic) & 
                (SensorData.timestamp == subquery.c.max_timestamp)
            )
            .order_by(SensorData.topic)
            .all()
        )
        
        result = [
            LatestReadingsResponse(
                topic=reading.topic,
                latest_data=SensorDataResponse.from_orm(reading)
            )
            for reading in latest_readings
        ]
        
        logger.info(f"Retrieved latest readings for {len(result)} topics")
        return result
        
    except Exception as e:
        logger.error(f"Error getting latest readings: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("", response_model=PaginatedResponse)
async def get_sensor_data(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(50, ge=1, le=100, description="Items per page"),
    topic: Optional[str] = Query(None, description="Filter by topic"),
    start_time: Optional[datetime] = Query(None, description="Filter by start time"),
    end_time: Optional[datetime] = Query(None, description="Filter by end time"),
    db: Session = Depends(get_db)
):
    """
    Get all sensor data with pagination and filtering
    Supports filtering by topic and time range
    """
    try:
        # Build query
        query = db.query(SensorData)
        
        # Apply filters
        if topic:
            query = query.filter(SensorData.topic == topic)
        
        if start_time:
            query = query.filter(SensorData.timestamp >= start_time)
        
        if end_time:
            query = query.filter(SensorData.timestamp <= end_time)
        
        # Get total count
        total = query.count()
        
        # Calculate pagination
        total_pages = (total + page_size - 1) // page_size
        offset = (page - 1) * page_size
        
        # Get paginated data
        sensor_data = query.order_by(desc(SensorData.timestamp)).offset(offset).limit(page_size).all()
        
        # Convert to response schema
        data = [SensorDataResponse.from_orm(item) for item in sensor_data]
        
        logger.info(f"Retrieved {len(data)} sensor data records (page {page}/{total_pages})")
        
        return PaginatedResponse(
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            data=data
        )
        
    except Exception as e:
        logger.error(f"Error getting sensor data: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/topics", response_model=List[str])
async def get_all_topics(db: Session = Depends(get_db)):
    """
    Get list of all unique topics that have sent data
    """
    try:
        topics = db.query(SensorData.topic).distinct().all()
        topic_list = [topic[0] for topic in topics]
        logger.info(f"Retrieved {len(topic_list)} unique topics")
        return topic_list
    except Exception as e:
        logger.error(f"Error getting topics: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{data_id}", response_model=SensorDataResponse)
async def get_sensor_data_by_id(data_id: int, db: Session = Depends(get_db)):
    """
    Get specific sensor data by ID
    """
    try:
        sensor_data = db.query(SensorData).filter(SensorData.id == data_id).first()
        
        if not sensor_data:
            raise HTTPException(status_code=404, detail=f"Sensor data with ID {data_id} not found")
        
        return SensorDataResponse.from_orm(sensor_data)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting sensor data by ID: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
