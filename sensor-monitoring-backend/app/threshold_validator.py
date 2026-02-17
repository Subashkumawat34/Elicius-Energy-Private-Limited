"""
Threshold validation service for sensor data
"""
from typing import Dict, List, Tuple
from app.config import settings
import logging

logger = logging.getLogger(__name__)


class ThresholdValidator:
    """Validates sensor data against configured thresholds"""
    
    def __init__(self):
        self.thresholds = settings.get_thresholds()
        logger.info(f"Initialized ThresholdValidator with thresholds: {self.thresholds}")
    
    def validate(self, sensor_data: Dict[str, float]) -> Tuple[bool, List[str], Dict[str, float], Dict[str, Dict[str, float]]]:
        """
        Validate sensor data against thresholds
        
        Args:
            sensor_data: Dictionary of sensor parameter names and values
            
        Returns:
            Tuple of (is_valid, violated_parameters, actual_values, threshold_values)
            - is_valid: True if all parameters are within thresholds
            - violated_parameters: List of parameter names that violated thresholds
            - actual_values: Dictionary of actual values for violated parameters
            - threshold_values: Dictionary of threshold values for violated parameters
        """
        violated_parameters = []
        actual_values = {}
        threshold_values = {}
        
        for param, value in sensor_data.items():
            if value is None:
                continue
                
            if param not in self.thresholds:
                logger.warning(f"No threshold configured for parameter: {param}")
                continue
            
            threshold = self.thresholds[param]
            min_val = threshold["min"]
            max_val = threshold["max"]
            
            # Check if value is outside threshold range
            if value < min_val or value > max_val:
                violated_parameters.append(param)
                actual_values[param] = value
                threshold_values[param] = threshold
                logger.info(f"Threshold violation detected: {param}={value} (expected {min_val}-{max_val})")
        
        is_valid = len(violated_parameters) == 0
        return is_valid, violated_parameters, actual_values, threshold_values
    
    def determine_severity(self, violated_parameters: List[str], actual_values: Dict[str, float]) -> str:
        """
        Determine alert severity based on violation magnitude
        
        Args:
            violated_parameters: List of violated parameter names
            actual_values: Actual values of violated parameters
            
        Returns:
            Severity level: 'warning' or 'critical'
        """
        # Simple logic: if more than 2 parameters violated or extreme deviation, mark as critical
        if len(violated_parameters) >= 3:
            return "critical"
        
        # Check for extreme deviations (>50% beyond threshold)
        for param, value in actual_values.items():
            if param in self.thresholds:
                threshold = self.thresholds[param]
                threshold_range = threshold["max"] - threshold["min"]
                
                if value < threshold["min"]:
                    deviation = threshold["min"] - value
                elif value > threshold["max"]:
                    deviation = value - threshold["max"]
                else:
                    deviation = 0
                
                # If deviation is more than 50% of threshold range, it's critical
                if deviation > (threshold_range * 0.5):
                    return "critical"
        
        return "warning"


# Global validator instance
threshold_validator = ThresholdValidator()
