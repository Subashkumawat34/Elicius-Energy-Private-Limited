"""
MQTT Subscriber Service
Continuously listens to MQTT topics and processes incoming sensor data
"""
import paho.mqtt.client as mqtt
import json
import logging
from datetime import datetime
from sqlalchemy.orm import Session
from app.config import settings
from app.database import SessionLocal
from app.models import SensorData, Alert
from app.threshold_validator import threshold_validator

logger = logging.getLogger(__name__)


class MQTTSubscriber:
    """MQTT Subscriber that processes sensor data and generates alerts"""
    
    def __init__(self):
        self.client = mqtt.Client(client_id="fastapi_sensor_monitor", protocol=mqtt.MQTTv311)
        self.client.on_connect = self.on_connect
        self.client.on_message = self.on_message
        self.client.on_disconnect = self.on_disconnect
        
        # Set credentials if provided
        if settings.MQTT_USERNAME and settings.MQTT_PASSWORD:
            self.client.username_pw_set(settings.MQTT_USERNAME, settings.MQTT_PASSWORD)
        
        self.topics = settings.mqtt_topics_list
        self.is_connected = False
        logger.info(f"MQTT Subscriber initialized for topics: {self.topics}")
    
    def on_connect(self, client, userdata, flags, rc):
        """Callback when connected to MQTT broker"""
        if rc == 0:
            self.is_connected = True
            logger.info(f"Connected to MQTT broker at {settings.MQTT_BROKER}:{settings.MQTT_PORT}")
            
            # Subscribe to all configured topics
            for topic in self.topics:
                client.subscribe(topic)
                logger.info(f"Subscribed to topic: {topic}")
        else:
            self.is_connected = False
            logger.error(f"Failed to connect to MQTT broker, return code: {rc}")
    
    def on_disconnect(self, client, userdata, rc):
        """Callback when disconnected from MQTT broker"""
        self.is_connected = False
        if rc != 0:
            logger.warning(f"Unexpected disconnection from MQTT broker, code: {rc}")
        else:
            logger.info("Disconnected from MQTT broker")
    
    def on_message(self, client, userdata, msg):
        """
        Callback when message received from MQTT
        Processes sensor data, stores in database, and generates alerts
        """
        try:
            topic = msg.topic
            payload = msg.payload.decode('utf-8')
            logger.info(f"Received message from topic '{topic}': {payload}")
            
            # Parse JSON payload
            try:
                sensor_data_dict = json.loads(payload)
            except json.JSONDecodeError as e:
                logger.error(f"Invalid JSON payload: {e}")
                return
            
            # Process the sensor data
            self.process_sensor_data(topic, sensor_data_dict, payload)
            
        except Exception as e:
            logger.error(f"Error processing MQTT message: {e}", exc_info=True)
    
    def process_sensor_data(self, topic: str, sensor_data_dict: dict, raw_json: str):
        """
        Process sensor data: store in database and validate thresholds
        
        Args:
            topic: MQTT topic name
            sensor_data_dict: Parsed sensor data dictionary
            raw_json: Raw JSON string
        """
        db: Session = SessionLocal()
        
        try:
            # Extract sensor values
            temperature = sensor_data_dict.get('temperature')
            humidity = sensor_data_dict.get('humidity')
            voltage = sensor_data_dict.get('voltage')
            current = sensor_data_dict.get('current')
            pressure = sensor_data_dict.get('pressure')
            
            # Create sensor data record
            sensor_data = SensorData(
                topic=topic,
                timestamp=datetime.utcnow(),
                temperature=temperature,
                humidity=humidity,
                voltage=voltage,
                current=current,
                pressure=pressure,
                raw_json=raw_json
            )
            
            db.add(sensor_data)
            db.commit()
            db.refresh(sensor_data)
            logger.info(f"Stored sensor data: ID={sensor_data.id}, Topic={topic}")
            
            # Validate thresholds
            is_valid, violated_params, actual_values, threshold_values = threshold_validator.validate(
                sensor_data_dict
            )
            
            if not is_valid:
                # Generate alert
                severity = threshold_validator.determine_severity(violated_params, actual_values)
                
                alert = Alert(
                    topic=topic,
                    timestamp=datetime.utcnow(),
                    violated_parameters=violated_params,
                    actual_values=actual_values,
                    threshold_values=threshold_values,
                    severity=severity,
                    resolved=False
                )
                
                db.add(alert)
                db.commit()
                db.refresh(alert)
                
                logger.warning(
                    f"Alert generated: ID={alert.id}, Topic={topic}, "
                    f"Severity={severity}, Violated={violated_params}"
                )
            else:
                logger.debug(f"All parameters within thresholds for topic: {topic}")
                
        except Exception as e:
            logger.error(f"Error in process_sensor_data: {e}", exc_info=True)
            db.rollback()
        finally:
            db.close()
    
    def connect(self):
        """Connect to MQTT broker"""
        try:
            logger.info(f"Connecting to MQTT broker at {settings.MQTT_BROKER}:{settings.MQTT_PORT}")
            self.client.connect(settings.MQTT_BROKER, settings.MQTT_PORT, keepalive=60)
        except Exception as e:
            logger.error(f"Failed to connect to MQTT broker: {e}")
            raise
    
    def start(self):
        """Start MQTT subscriber in background loop"""
        try:
            self.connect()
            self.client.loop_start()  # Non-blocking loop
            logger.info("MQTT subscriber started successfully")
        except Exception as e:
            logger.error(f"Failed to start MQTT subscriber: {e}")
            raise
    
    def stop(self):
        """Stop MQTT subscriber"""
        try:
            self.client.loop_stop()
            self.client.disconnect()
            logger.info("MQTT subscriber stopped")
        except Exception as e:
            logger.error(f"Error stopping MQTT subscriber: {e}")


# Global MQTT subscriber instance
mqtt_subscriber = MQTTSubscriber()
