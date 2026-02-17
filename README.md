# Full Stack IoT Sensor Monitoring System

A comprehensive real-time sensor monitoring solution with FastAPI backend, React frontend, MQTT integration, and MySQL database.

## 📁 Repository Structure

This workspace contains two main repositories:

### 1. sensor-monitoring-backend
Python FastAPI service with MQTT subscriber, MySQL database, and alerting system.

📖 **[Backend README](./sensor-monitoring-backend/README.md)**

### 2. sensor-monitoring-frontend  
React dashboard with real-time sensor data visualization and alerts management.

📖 **[Frontend README](./sensor-monitoring-frontend/README.md)**

## 🚀 Quick Start (5 Minutes)

### Prerequisites
- Docker & Docker Compose installed
- Node.js 16+ (for frontend development)

### Step 1: Start Backend Services

```bash
cd sensor-monitoring-backend
docker-compose up -d
```

This starts:
- MySQL database (port 3306)
- Mosquitto MQTT broker (port 1883)
- FastAPI backend (port 8080)
- Node-RED (port 1880)
- phpMyAdmin (port 8081)

### Step 2: Set Up MQTT Simulation

1. Open Node-RED: http://localhost:1880
2. Follow instructions in [NODE_RED_SETUP.md](./sensor-monitoring-backend/NODE_RED_SETUP.md)
3. Import flows and deploy

### Step 3: Start Frontend

```bash
cd ../sensor-monitoring-frontend
npm install
npm run dev
```

Frontend opens at: http://localhost:3000

### Step 4: Explore

- **Dashboard**: http://localhost:3000 - Real-time sensor readings
- **Alerts**: http://localhost:3000/alerts - Threshold violations
- **Raw Data**: http://localhost:3000/data - Complete sensor history
- **API Docs**: http://localhost:8080/docs - Interactive API docs

## 📊 System Architecture

```
MQTT Broker (Mosquitto)
    ↓
FastAPI Backend ← → MySQL Database
    ↓ (REST API)
React Frontend
```

- **10 MQTT Topics**: `sensor/device1` to `sensor/device10`
- **5 Sensor Parameters**: Temperature, Humidity, Voltage, Current, Pressure
- **Real-time Processing**: Threshold validation and alert generation
- **Auto-refresh**: Frontend updates every 5 seconds

## 🎯 Features

### Backend
- ✅ MQTT subscriber for 10 topics
- ✅ Real-time threshold validation
- ✅ Automatic alert generation
- ✅ RESTful API with pagination
- ✅ Docker containerization

### Frontend
- ✅ Real-time dashboard with statistics
- ✅ Alerts page with filtering
- ✅ Raw data table with pagination
- ✅ Responsive glassmorphism design
- ✅ Auto-refresh functionality

## 📚 Documentation

- 📖 [Backend README](./sensor-monitoring-backend/README.md) - API endpoints, setup, configuration
- 📖 [Frontend README](./sensor-monitoring-frontend/README.md) - Components, pages, styling
- 📖 [Node-RED Setup](./sensor-monitoring-backend/NODE_RED_SETUP.md) - MQTT simulation guide
- 📖 [Deployment Guide](./DEPLOYMENT_GUIDE.md) - Cloud deployment options

## 🧪 Testing

### Verify Backend
```bash
curl http://localhost:8080/health
curl http://localhost:8080/api/alerts/statistics
```

### Test MQTT Publishing
```bash
mosquitto_pub -h localhost -t "sensor/device1" -m '{"temperature":55,"humidity":65,"voltage":4.5,"current":1.2,"pressure":1010}'
```
This should generate a temperature threshold alert!

### Check Database
- phpMyAdmin: http://localhost:8081
- Username: `root`, Password: `rootpassword`
- Database: `sensor_monitoring`

## 🛠️ Development

### Backend
```bash
cd sensor-monitoring-backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

### Frontend
```bash
cd sensor-monitoring-frontend
npm run dev
```

## 📦 Deployment

See **[DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)** for comprehensive deployment instructions:

- 🐳 Docker Compose (local/VM)
- ☁️ Railway + Vercel (cloud, recommended)
- 🌐 AWS (EC2 + RDS + S3)
- 💨 Other options (Render, Netlify, etc.)

## 🎥 Video Demo

**Assessment Requirement**: 5-minute video walkthrough

### Suggested Script
1. **Introduction** (30s): Project overview, tech stack
2. **Backend Demo** (90s): Docker services, API docs, database
3. **Node-RED** (45s): MQTT simulation flows
4. **Frontend Demo** (120s): Dashboard, Alerts, Raw Data pages
5. **Alert Generation** (45s): Publish MQTT message, show alert
6. **Conclusion** (30s): Deployment options, GitHub repos

## 📋 Checklist

### Backend
- [x] FastAPI application with MQTT subscriber
- [x] MySQL database with sensor_data and alerts tables
- [x] Threshold validation logic
- [x] REST API endpoints (sensor data, alerts, statistics)
- [x] Docker Compose configuration
- [x] Comprehensive README

### Frontend
- [x] React dashboard with real-time updates
- [x] Alerts page with filtering and pagination
- [x] Raw data page with time/topic filters
- [x] Responsive design with TailwindCSS
- [x] API integration with auto-refresh
- [x] Comprehensive README

### MQTT & Docker
- [x] Mosquitto MQTT broker
- [x] Node-RED simulation setup
- [x] Docker multi-container setup
- [x] All services orchestrated

### Documentation
- [x] Backend README with API docs
- [x] Frontend README with component docs
- [x] Node-RED setup guide
- [x] Deployment guide (Railway, Vercel, AWS)
- [x] This main README

## 🌐 Access Points

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:3000 | - |
| Backend API | http://localhost:8080 | - |
| API Docs | http://localhost:8080/docs | - |
| MQTT Broker | localhost:1883 | None |
| Node-RED | http://localhost:1880 | None |
| phpMyAdmin | http://localhost:8081 | root/rootpassword |

## 🔧 Environment Variables

### Backend (.env)
```env
DB_HOST=mysql
MQTT_BROKER=mosquitto
MQTT_TOPICS=sensor/device1,sensor/device2,...
THRESHOLD_TEMPERATURE_MAX=45
CORS_ORIGINS=http://localhost:3000
```

### Frontend (.env)
```env
VITE_API_BASE_URL=http://localhost:8080
```

## 🐛 Troubleshooting

### Backend not connecting to database
```bash
docker-compose logs mysql
# Check if MySQL is fully started
```

### Frontend shows API errors
- Verify backend is running: `curl http://localhost:8080/health`
- Check CORS configuration in backend `.env`

### No alerts generating
- Publish test message with threshold violation (temperature > 45°C)
- Check backend logs: `docker-compose logs -f backend`

## 📞 Support

For issues or questions:
1. Check respective README files
2. Review Docker logs: `docker-compose logs -f`
3. Verify environment variables
4. Check deployment guide for cloud setup

## 📄 License

Created for educational purposes as part of Full Stack Developer assessment.

## 👨‍💻 Author

Full Stack Developer (React + Python Backend) Assessment Project

---

## 🎓 Assessment Completion

### Deliverables
1. ✅ Backend repository with FastAPI + MQTT + MySQL
2. ✅ Frontend repository with React dashboard
3. ✅ Docker containerization with docker-compose
4. ✅ Comprehensive README files
5. ✅ Deployment guide with hosting exploration
6. ⏳ Video demo (to be recorded)
7. ⏳ GitHub repositories (to be created)

### Submission
- **Deadline**: 18/02/2026 (EOD)
- **Form**: https://forms.gle/vUJMkjS1e2kXsXXS7
- **Requirements**: 2 GitHub repos + README + 5-min video

---

**Ready to impress! 🚀**
