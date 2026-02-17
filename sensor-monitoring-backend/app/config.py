"""
Configuration management using Pydantic settings
"""
from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    # Database Configuration
    DB_HOST: str = "localhost"
    DB_PORT: int = 3306
    DB_USER: str = "root"
    DB_PASSWORD: str = "rootpassword"
    DB_NAME: str = "sensor_monitoring"
    
    # MQTT Configuration
    MQTT_BROKER: str = "localhost"
    MQTT_PORT: int = 1883
    MQTT_USERNAME: str = ""
    MQTT_PASSWORD: str = ""
    MQTT_TOPICS: str = "sensor/device1,sensor/device2,sensor/device3,sensor/device4,sensor/device5"
    
    # Threshold Configuration
    THRESHOLD_TEMPERATURE_MIN: float = 10.0
    THRESHOLD_TEMPERATURE_MAX: float = 45.0
    THRESHOLD_HUMIDITY_MIN: float = 20.0
    THRESHOLD_HUMIDITY_MAX: float = 80.0
    THRESHOLD_VOLTAGE_MIN: float = 3.0
    THRESHOLD_VOLTAGE_MAX: float = 5.5
    THRESHOLD_CURRENT_MIN: float = 0.1
    THRESHOLD_CURRENT_MAX: float = 3.0
    THRESHOLD_PRESSURE_MIN: float = 950.0
    THRESHOLD_PRESSURE_MAX: float = 1050.0
    
    # Application Configuration
    APP_HOST: str = "0.0.0.0"
    APP_PORT: int = 8080
    CORS_ORIGINS: str = "http://localhost:3000,http://localhost:5173"
    
    @property
    def database_url(self) -> str:
        """Generate database URL for SQLAlchemy"""
        return f"mysql+pymysql://{self.DB_USER}:{self.DB_PASSWORD}@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
    
    @property
    def mqtt_topics_list(self) -> List[str]:
        """Parse MQTT topics string into list"""
        return [topic.strip() for topic in self.MQTT_TOPICS.split(",")]
    
    @property
    def cors_origins_list(self) -> List[str]:
        """Parse CORS origins string into list"""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",")]
    
    def get_thresholds(self) -> dict:
        """Get all threshold values as dictionary"""
        return {
            "temperature": {"min": self.THRESHOLD_TEMPERATURE_MIN, "max": self.THRESHOLD_TEMPERATURE_MAX},
            "humidity": {"min": self.THRESHOLD_HUMIDITY_MIN, "max": self.THRESHOLD_HUMIDITY_MAX},
            "voltage": {"min": self.THRESHOLD_VOLTAGE_MIN, "max": self.THRESHOLD_VOLTAGE_MAX},
            "current": {"min": self.THRESHOLD_CURRENT_MIN, "max": self.THRESHOLD_CURRENT_MAX},
            "pressure": {"min": self.THRESHOLD_PRESSURE_MIN, "max": self.THRESHOLD_PRESSURE_MAX},
        }
    
    class Config:
        env_file = ".env"
        case_sensitive = True


# Global settings instance
settings = Settings()
