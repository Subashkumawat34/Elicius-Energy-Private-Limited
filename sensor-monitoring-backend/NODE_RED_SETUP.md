# Node-RED MQTT Sensor Simulation Setup

This guide explains how to set up Node-RED flows to simulate IoT sensor data for the monitoring system.

## 🚀 Quick Start

1. **Access Node-RED**
   - If using Docker: http://localhost:1880
   - If standalone: Install with `npm install -g node-red` and run `node-red`

2. **Import Flow**
   - Copy the flow JSON from `nodered_flows.json` (below)
   - In Node-RED, click Menu → Import → Clipboard
   - Paste the JSON and click Import

3. **Deploy**
   - Click the **Deploy** button (top right)
   - Flows will start publishing sensor data

## 📡 MQTT Topics

The simulation publishes to these topics:
- `sensor/device1`
- `sensor/device2`
- `sensor/device3`
- `sensor/device4`
- `sensor/device5`
- `sensor/device6`
- `sensor/device7`
- `sensor/device8`
- `sensor/device9`
- `sensor/device10`

## 📊 Data Format

Each message contains 5 sensor parameters:

```json
{
  "temperature": 25.5,
  "humidity": 65.2,
  "voltage": 4.8,
  "current": 1.2,
  "pressure": 1013.25
}
```

## 🎯 Simulation Logic

### Normal Values
- **Temperature**: 10-60°C (threshold: 10-45°C)
- **Humidity**: 20-100% (threshold: 20-80%)
- **Voltage**: 3-5V (threshold: 3.0-5.5V)
- **Current**: 0-3A (threshold: 0.1-3.0A)
- **Pressure**: 950-1050 hPa (threshold: 950-1050 hPa)

### Threshold Violations
- 20% of messages intentionally violate thresholds
- This ensures the alert system is properly tested
- Violations are random across different parameters

## 🔧 Manual Flow Creation

If you prefer to create flows manually:

### Flow for Each Device

1. **Inject Node** (Timestamp)
   - Repeat: interval
   - Every: 5 seconds
   - Name: Device X Trigger

2. **Function Node** (Generate Data)
   - Name: Generate Sensor Data X
   - Code:
   ```javascript
   // Random value with 20% chance of threshold violation
   function randomValue(min, max, thresholdMin, thresholdMax) {
       if (Math.random() < 0.2) {
           // Violate threshold
           if (Math.random() < 0.5) {
               return Math.random() * (thresholdMin - min) + min;
           } else {
               return Math.random() * (max - thresholdMax) + thresholdMax;
           }
       } else {
           // Normal value
           return Math.random() * (thresholdMax - thresholdMin) + thresholdMin;
       }
   }

   msg.payload = {
       temperature: randomValue(10, 60, 10, 45),
       humidity: randomValue(20, 100, 20, 80),
       voltage: randomValue(3, 5.5, 3.0, 5.5),
       current: randomValue(0, 3.5, 0.1, 3.0),
       pressure: randomValue(900, 1100, 950, 1050)
   };

   return msg;
   ```

3. **MQTT Output Node**
   - Server: localhost:1883 (or your broker)
   - Topic: `sensor/deviceX` (replace X with number)
   - QoS: 0
   - Name: Publish to MQTT

### Connection
Connect: Inject → Function → MQTT Output

## 📝 Pre-built Flow JSON

Create a file `nodered_flows.json` in the backend directory with this content:

```json
[
  {
    "id": "sensor_flow_1",
    "type": "tab",
    "label": "Sensor Simulation",
    "disabled": false,
    "info": "MQTT sensor data simulation for IoT monitoring"
  },
  {
    "id": "inject_1",
    "type": "inject",
    "z": "sensor_flow_1",
    "name": "Device 1 Trigger",
    "repeat": "5",
    "crontab": "",
    "once": true,
    "topic": "",
    "payload": "",
    "payloadType": "date",
    "x": 140,
    "y": 60,
    "wires": [["function_1"]]
  },
  {
    "id": "function_1",
    "type": "function",
    "z": "sensor_flow_1",
    "name": "Generate Data 1",
    "func": "function random(min, max, tMin, tMax) {\n  if (Math.random() < 0.2) {\n    return Math.random() < 0.5 ? Math.random() * (tMin - min) + min : Math.random() * (max - tMax) + tMax;\n  }\n  return Math.random() * (tMax - tMin) + tMin;\n}\n\nmsg.payload = {\n  temperature: random(10, 60, 10, 45),\n  humidity: random(20, 100, 20, 80),\n  voltage: random(3, 5.5, 3.0, 5.5),\n  current: random(0, 3.5, 0.1, 3.0),\n  pressure: random(900, 1100, 950, 1050)\n};\n\nreturn msg;",
    "outputs": 1,
    "x": 340,
    "y": 60,
    "wires": [["mqtt_1"]]
  },
  {
    "id": "mqtt_1",
    "type": "mqtt out",
    "z": "sensor_flow_1",
    "name": "sensor/device1",
    "topic": "sensor/device1",
    "qos": "0",
    "retain": "false",
    "broker": "mqtt_broker",
    "x": 560,
    "y": 60,
    "wires": []
  },
  {
    "id": "mqtt_broker",
    "type": "mqtt-broker",
    "name": "Local Mosquitto",
    "broker": "mosquitto",
    "port": "1883",
    "clientid": "nodered_simulator",
    "autoConnect": true,
    "usetls": false,
    "protocolVersion": "4",
    "keepalive": "60",
    "cleansession": true
  }
]
```

**Note**: This is a simplified version showing Device 1 only. Duplicate the inject, function, and MQTT nodes for devices 2-10, changing the topic names accordingly.

## 🔍 Monitoring

### In Node-RED
- Add **Debug nodes** after function nodes to see generated data
- Check deployment status (green dot = active)

### Using MQTT Client
```bash
# Subscribe to all sensor topics
mosquitto_sub -h localhost -t "sensor/#" -v
```

### In Backend Logs
```bash
# Docker
docker-compose logs -f backend

# You should see messages like:
# "Received message from topic 'sensor/device1': {"temperature": 25.5, ...}"
```

## 🎛️ Customization

### Change Publish Frequency
- Edit Inject node interval (default: 5 seconds)
- Higher frequency = more data, higher load

### Adjust Violation Rate
- Modify `Math.random() < 0.2` to change from 20%
- Higher value = more alerts generated

### Add More Parameters
- Edit function node to include additional fields
- Update thresholds in backend configuration

## ⚠️ Important Notes

1. **MQTT Broker**: Ensure Mosquitto is running before deploying flows
2. **Topic Names**: Must match backend configuration
3. **Data Types**: All values must be numbers (floats)
4. **Performance**: 10 topics × 5s interval = 2 messages/second (manageable)

## 🐛 Troubleshooting

### Messages Not Publishing
- Check MQTT broker is running: `docker-compose ps`
- Verify Node-RED is deployed (Deploy button)
- Check MQTT broker config in Node-RED

### No Alerts Generated
- Increase violation rate in function node
- Verify backend threshold configuration
- Check backend is subscribed to topics

### High CPU Usage
- Reduce publish frequency
- Decrease number of active flows

## 📚 Additional Resources

- [Node-RED Documentation](https://nodered.org/docs/)
- [MQTT Essentials](https://www.hivemq.com/mqtt-essentials/)
- [Mosquitto Documentation](https://mosquitto.org/documentation/)

---

**Ready to Start**: After following this guide, your MQTT simulation should be generating sensor data that the backend will process and display in the frontend dashboard!
