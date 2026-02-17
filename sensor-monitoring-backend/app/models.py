"""
Database models using SQLAlchemy ORM
"""
from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, Boolean, Enum, Text
from sqlalchemy.ext.declarative import declarative_base
from datetime import datetime
import enum

Base = declarative_base()


class SensorData(Base):
    """Model for storing raw sensor data"""
    __tablename__ = "sensor_data"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    topic = Column(String(255), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    temperature = Column(Float, nullable=True)
    humidity = Column(Float, nullable=True)
    voltage = Column(Float, nullable=True)
    current = Column(Float, nullable=True)
    pressure = Column(Float, nullable=True)
    raw_json = Column(Text, nullable=False)
    
    def __repr__(self):
        return f"<SensorData(id={self.id}, topic={self.topic}, timestamp={self.timestamp})>"


class SeverityEnum(str, enum.Enum):
    """Alert severity levels"""
    warning = "warning"
    critical = "critical"


class Alert(Base):
    """Model for storing threshold violation alerts"""
    __tablename__ = "alerts"
    
    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    topic = Column(String(255), nullable=False, index=True)
    timestamp = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)
    violated_parameters = Column(JSON, nullable=False)  # List of violated parameter names
    actual_values = Column(JSON, nullable=False)  # Actual sensor values
    threshold_values = Column(JSON, nullable=False)  # Expected threshold values
    severity = Column(Enum(SeverityEnum), default=SeverityEnum.warning, nullable=False)
    resolved = Column(Boolean, default=False, nullable=False, index=True)
    
    def __repr__(self):
        return f"<Alert(id={self.id}, topic={self.topic}, severity={self.severity}, resolved={self.resolved})>"
