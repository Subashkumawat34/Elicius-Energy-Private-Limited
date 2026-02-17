"""
API Router for Alerts endpoints
"""
from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app.models import Alert
from app.schemas import AlertResponse, PaginatedResponse, StatisticsResponse
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/alerts", tags=["Alerts"])


@router.get("", response_model=PaginatedResponse)
async def get_alerts(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    topic: Optional[str] = Query(None, description="Filter by topic"),
    severity: Optional[str] = Query(None, description="Filter by severity (warning/critical)"),
    resolved: Optional[bool] = Query(None, description="Filter by resolved status"),
    start_time: Optional[datetime] = Query(None, description="Filter by start time"),
    end_time: Optional[datetime] = Query(None, description="Filter by end time"),
    db: Session = Depends(get_db)
):
    """
    Get all alerts with pagination and filtering
    Supports filtering by topic, severity, resolved status, and time range
    """
    try:
        # Build query
        query = db.query(Alert)
        
        # Apply filters
        if topic:
            query = query.filter(Alert.topic == topic)
        
        if severity:
            query = query.filter(Alert.severity == severity)
        
        if resolved is not None:
            query = query.filter(Alert.resolved == resolved)
        
        if start_time:
            query = query.filter(Alert.timestamp >= start_time)
        
        if end_time:
            query = query.filter(Alert.timestamp <= end_time)
        
        # Get total count
        total = query.count()
        
        # Calculate pagination
        total_pages = (total + page_size - 1) // page_size
        offset = (page - 1) * page_size
        
        # Get paginated data
        alerts = query.order_by(desc(Alert.timestamp)).offset(offset).limit(page_size).all()
        
        # Convert to response schema
        data = [AlertResponse.from_orm(alert) for alert in alerts]
        
        logger.info(f"Retrieved {len(data)} alerts (page {page}/{total_pages})")
        
        return PaginatedResponse(
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages,
            data=data
        )
        
    except Exception as e:
        logger.error(f"Error getting alerts: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/active", response_model=List[AlertResponse])
async def get_active_alerts(db: Session = Depends(get_db)):
    """
    Get all unresolved/active alerts
    """
    try:
        alerts = (
            db.query(Alert)
            .filter(Alert.resolved == False)
            .order_by(desc(Alert.timestamp))
            .all()
        )
        
        data = [AlertResponse.from_orm(alert) for alert in alerts]
        logger.info(f"Retrieved {len(data)} active alerts")
        return data
        
    except Exception as e:
        logger.error(f"Error getting active alerts: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/{alert_id}/resolve")
async def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    """
    Mark an alert as resolved
    """
    try:
        alert = db.query(Alert).filter(Alert.id == alert_id).first()
        
        if not alert:
            raise HTTPException(status_code=404, detail=f"Alert with ID {alert_id} not found")
        
        alert.resolved = True
        db.commit()
        
        logger.info(f"Alert {alert_id} marked as resolved")
        return {"message": f"Alert {alert_id} resolved successfully", "alert_id": alert_id}
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error resolving alert: {e}", exc_info=True)
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/statistics", response_model=StatisticsResponse)
async def get_statistics(db: Session = Depends(get_db)):
    """
    Get overall statistics
    Returns total messages, alerts count, active alerts, topics monitored
    """
    try:
        # Get total messages
        from app.models import SensorData
        total_messages = db.query(func.count(SensorData.id)).scalar() or 0
        
        # Get latest message time
        latest_message = db.query(func.max(SensorData.timestamp)).scalar()
        
        # Get total alerts
        total_alerts = db.query(func.count(Alert.id)).scalar() or 0
        
        # Get active alerts
        active_alerts = db.query(func.count(Alert.id)).filter(Alert.resolved == False).scalar() or 0
        
        # Get topics monitored
        topics_monitored = db.query(func.count(func.distinct(SensorData.topic))).scalar() or 0
        
        stats = StatisticsResponse(
            total_messages=total_messages,
            active_alerts=active_alerts,
            total_alerts=total_alerts,
            topics_monitored=topics_monitored,
            latest_message_time=latest_message
        )
        
        logger.info(f"Statistics retrieved: {stats}")
        return stats
        
    except Exception as e:
        logger.error(f"Error getting statistics: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
