"""
Pydantic schemas for request/response validation
"""
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional, Dict, List, Any


# Sensor Data Schemas
class SensorDataBase(BaseModel):
    """Base schema for sensor data"""
    temperature: Optional[float] = None
    humidity: Optional[float] = None
    voltage: Optional[float] = None
    current: Optional[float] = None
    pressure: Optional[float] = None


class SensorDataCreate(SensorDataBase):
    """Schema for creating sensor data"""
    topic: str


class SensorDataResponse(SensorDataBase):
    """Schema for sensor data response"""
    id: int
    topic: str
    timestamp: datetime
    
    class Config:
        from_attributes = True


# Alert Schemas
class AlertBase(BaseModel):
    """Base schema for alerts"""
    topic: str
    violated_parameters: List[str]
    actual_values: Dict[str, float]
    threshold_values: Dict[str, Dict[str, float]]
    severity: str


class AlertCreate(AlertBase):
    """Schema for creating alerts"""
    pass


class AlertResponse(AlertBase):
    """Schema for alert response"""
    id: int
    timestamp: datetime
    resolved: bool
    
    class Config:
        from_attributes = True


# Statistics Schema
class StatisticsResponse(BaseModel):
    """Schema for statistics response"""
    total_messages: int
    active_alerts: int
    total_alerts: int
    topics_monitored: int
    latest_message_time: Optional[datetime] = None


# Pagination Schema
class PaginatedResponse(BaseModel):
    """Generic paginated response"""
    total: int
    page: int
    page_size: int
    total_pages: int
    data: List[Any]


# Latest Readings Schema
class LatestReadingsResponse(BaseModel):
    """Schema for latest readings per topic"""
    topic: str
    latest_data: SensorDataResponse
