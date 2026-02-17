# IoT Sensor Monitoring - Backend

A robust FastAPI backend service for real-time IoT sensor data monitoring with MQTT integration, MySQL database, threshold validation, and alerting system.

## 🚀 Features

- **MQTT Integration**: Continuously listens to 5-10 MQTT topics for sensor data
- **Real-time Processing**: Processes incoming JSON messages with 5 sensor parameters
- **Database Storage**: Stores all raw sensor data in MySQL database
- **Threshold Validation**: Validates sensor readings against configurable thresholds
- **Alert Generation**: Automatically generates alerts for threshold violations with severity levels
- **RESTful API**: Comprehensive API endpoints for data retrieval and management
- **Docker Support**: Fully containerized with Docker Compose

## 📋 Tech Stack

- **Framework**: FastAPI 0.115.0
- **Database**: MySQL 8.0 with SQLAlchemy ORM
- **MQTT Client**: Paho-MQTT 2.1.0
- **Async Runtime**: Uvicorn with asyncio support
- **Containerization**: Docker & Docker Compose

## 🏗️ Architecture

```
app/
├── main.py                 # FastAPI application entry point
├── config.py              # Configuration management
├── database.py            # Database connection & session
├── models.py              # SQLAlchemy database models
├── schemas.py             # Pydantic request/response schemas
├── mqtt_subscriber.py     # MQTT listener service
├── threshold_validator.py # Threshold validation logic
└── routers/
    ├── sensor_data.py     # Sensor data API endpoints
    └── alerts.py          # Alerts API endpoints
```

## 📊 Database Schema

### sensor_data Table
| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | Unique identifier |
| topic | VARCHAR(255) | MQTT topic name |
| timestamp | DATETIME | Message received time |
| temperature | FLOAT | Temperature value (°C) |
| humidity | FLOAT | Humidity value (%) |
| voltage | FLOAT | Voltage value (V) |
| current | FLOAT | Current value (A) |
| pressure | FLOAT | Pressure value (hPa) |
| raw_json | TEXT | Complete raw message |

### alerts Table
| Column | Type | Description |
|--------|------|-------------|
| id | INT (PK) | Alert identifier |
| topic | VARCHAR(255) | Source MQTT topic |
| timestamp | DATETIME | Alert generation time |
| violated_parameters | JSON | Violated parameter names |
| actual_values | JSON | Actual sensor values |
| threshold_values | JSON | Expected threshold values |
| severity | ENUM | warning/critical |
| resolved | BOOLEAN | Alert status |

## 🔧 Configuration

Default threshold values (configurable via `.env`):

| Parameter | Min | Max | Unit |
|-----------|-----|-----|------|
| Temperature | 10 | 45 | °C |
| Humidity | 20 | 80 | % |
| Voltage | 3.0 | 5.5 | V |
| Current | 0.1 | 3.0 | A |
| Pressure | 950 | 1050 | hPa |

## 🚀 Quick Start

### Using Docker Compose (Recommended)

1. **Clone the repository**
```bash
git clone <repository-url>
cd sensor-monitoring-backend
```

2. **Configure environment variables**
```bash
cp .env.example .env
# Edit .env with your configurations if needed
```

3. **Start all services**
```bash
docker-compose up --build
```

This will start:
- MySQL database (port 3306)
- Mosquitto MQTT broker (port 1883)
- FastAPI backend (port 8080)
- Node-RED for MQTT simulation (port 1880)
- phpMyAdmin for database management (port 8081)

### Manual Setup

1. **Install dependencies**
```bash
pip install -r requirements.txt
```

2. **Set up MySQL database**
```bash
# Create database
mysql -u root -p
CREATE DATABASE sensor_monitoring;
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your database and MQTT broker details
```

4. **Run the application**
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
```

## 📡 API Endpoints

### Sensor Data
- `GET /api/sensor-data/latest` - Get latest readings per topic
- `GET /api/sensor-data` - Get all sensor data (paginated, filterable)
- `GET /api/sensor-data/topics` - Get all unique topics
- `GET /api/sensor-data/{id}` - Get specific sensor data by ID

### Alerts
- `GET /api/alerts` - Get all alerts (paginated, filterable)
- `GET /api/alerts/active` - Get unresolved alerts only
- `POST /api/alerts/{id}/resolve` - Mark alert as resolved
- `GET /api/alerts/statistics` - Get overall statistics

### Health
- `GET /` - API info and status
- `GET /health` - Health check

## 🧪 API Examples

### Get Latest Readings
```bash
curl http://localhost:8080/api/sensor-data/latest
```

### Get Alerts with Filters
```bash
curl "http://localhost:8080/api/alerts?severity=critical&resolved=false&page=1&page_size=20"
```

### Get Statistics
```bash
curl http://localhost:8080/api/alerts/statistics
```

## 📝 MQTT Message Format

The backend expects JSON messages in the following format:

```json
{
  "temperature": 25.5,
  "humidity": 65.2,
  "voltage": 4.8,
  "current": 1.2,
  "pressure": 1013.25
}
```

## 🔄 Alert Logic

Alerts are generated when:
1. Any sensor parameter falls outside its threshold range
2. Severity is determined by:
   - **Critical**: 3+ parameters violated OR >50% deviation from threshold
   - **Warning**: 1-2 parameters violated within normal deviation

## 🌐 Accessing Services

| Service | URL | Credentials |
|---------|-----|-------------|
| Backend API | http://localhost:8080 | - |
| API Docs (Swagger) | http://localhost:8080/docs | - |
| MQTT Broker | localhost:1883 | None |
| Node-RED | http://localhost:1880 | None |
| phpMyAdmin | http://localhost:8081 | root/rootpassword |

## 🧪 Testing

Access the interactive API documentation at:
- Swagger UI: http://localhost:8080/docs
- ReDoc: http://localhost:8080/redoc

## 🛠️ Development

```bash
# Install development dependencies
pip install -r requirements.txt

# Run with auto-reload
uvicorn app.main:app --reload

# Check logs
docker-compose logs -f backend
```

## 📦 Deployment

### Option 1: Railway
1. Push code to GitHub
2. Connect Railway to your repository
3. Add environment variables
4. Deploy MySQL and FastAPI services

### Option 2: Docker on Cloud VM
1. Deploy to AWS EC2, Google Cloud, or Azure
2. Install Docker and Docker Compose
3. Run `docker-compose up -d`

## 🔒 Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=rootpassword
DB_NAME=sensor_monitoring

# MQTT
MQTT_BROKER=localhost
MQTT_PORT=1883
MQTT_TOPICS=sensor/device1,sensor/device2,...

# Thresholds
THRESHOLD_TEMPERATURE_MIN=10
THRESHOLD_TEMPERATURE_MAX=45
# ... (see .env.example for all)

# Application
APP_HOST=0.0.0.0
APP_PORT=8080
CORS_ORIGINS=http://localhost:3000
```

## 📚 Project Structure

- `/app` - Main application code
- `/tests` - Unit and integration tests
- `/mosquitto` - MQTT broker configuration
- `docker-compose.yml` - Multi-container setup
- `Dockerfile` - Backend container definition
- `requirements.txt` - Python dependencies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is created for educational purposes as part of a Full Stack Developer assessment.

## 👨‍💻 Author

Created as part of Full Stack Developer (React + Python Backend) Assessment

---

**Note**: This is a demonstration project showcasing MQTT integration, real-time data processing, and alerting capabilities in a production-ready architecture.
