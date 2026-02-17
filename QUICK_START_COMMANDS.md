# Quick Start Commands - IoT Sensor Monitoring System

Quick reference for common commands during development and deployment.

---

## 🚀 First Time Setup

### Backend
```bash
cd sensor-monitoring-backend
docker-compose up -d
docker-compose ps  # Verify all services are running
docker-compose logs -f backend  # Watch backend logs
```

### Frontend
```bash
cd sensor-monitoring-frontend
npm install
npm run dev
```

---

## 🔄 Daily Development

### Start Everything
```bash
# Backend (from sensor-monitoring-backend/)
docker-compose up -d

# Frontend (from sensor-monitoring-frontend/)
npm run dev
```

### Stop Everything
```bash
# Backend
docker-compose down

# Frontend
# Ctrl+C in terminal
```

### Restart Backend
```bash
docker-compose restart backend
```

---

## 📊 Monitoring & Debugging

### View Logs
```bash
# All services
docker-compose logs -f

# Backend only
docker-compose logs -f backend

# MySQL only
docker-compose logs -f mysql

# MQTT broker
docker-compose logs -f mosquitto
```

### Check Service Status
```bash
docker-compose ps
```

### Database Access
```bash
# Via phpMyAdmin
# Open: http://localhost:8081
# User: root
# Pass: rootpassword

# Via MySQL CLI
docker-compose exec mysql mysql -u root -p
# Password: rootpassword
```

---

## 🧪 Testing

### Test Backend API
```bash
# Health check
curl http://localhost:8080/health

# Get statistics
curl http://localhost:8080/api/alerts/statistics

# Get latest readings
curl http://localhost:8080/api/sensor-data/latest

# Get alerts
curl http://localhost:8080/api/alerts
```

### Test MQTT Publishing
```bash
# Normal message
mosquitto_pub -h localhost -t "sensor/device1" -m '{"temperature":25,"humidity":60,"voltage":4.5,"current":1.2,"pressure":1010}'

# Threshold violation (temperature)
mosquitto_pub -h localhost -t "sensor/device1" -m '{"temperature":55,"humidity":60,"voltage":4.5,"current":1.2,"pressure":1010}'

# Threshold violation (critical - multiple parameters)
mosquitto_pub -h localhost -t "sensor/device1" -m '{"temperature":60,"humidity":95,"voltage":6.0,"current":4.0,"pressure":1010}'
```

### Subscribe to MQTT Topics
```bash
# All sensor topics
mosquitto_sub -h localhost -t "sensor/#" -v

# Specific topic
mosquitto_sub -h localhost -t "sensor/device1" -v
```

---

## 🏗️ Building & Deployment

### Build Frontend
```bash
cd sensor-monitoring-frontend
npm run build
# Output in dist/
```

### Build Backend Docker Image
```bash
cd sensor-monitoring-backend
docker build -t sensor-monitoring-backend .
```

### Rebuild All Containers
```bash
docker-compose up -d --build
```

---

## 🗄️ Database Management

### Access MySQL Shell
```bash
docker-compose exec mysql mysql -u sensoruser -p sensor_monitoring
# Password: sensorpass
```

### Useful SQL Queries
```sql
-- Count total messages
SELECT COUNT(*) FROM sensor_data;

-- View recent sensor data
SELECT * FROM sensor_data ORDER BY timestamp DESC LIMIT 10;

-- Count alerts by severity
SELECT severity, COUNT(*) FROM alerts GROUP BY severity;

-- View unresolved alerts
SELECT * FROM alerts WHERE resolved = FALSE ORDER BY timestamp DESC;

-- Clean old data (optional)
DELETE FROM sensor_data WHERE timestamp < DATE_SUB(NOW(), INTERVAL 7 DAY);
```

### Database Backup
```bash
# Export
docker-compose exec mysql mysqldump -u root -p sensor_monitoring > backup.sql

# Import
docker-compose exec -T mysql mysql -u root -p sensor_monitoring < backup.sql
```

---

## 🧹 Cleanup

### Remove All Data
```bash
# Stop and remove all containers, volumes
docker-compose down -v

# This will delete all sensor data and alerts!
```

### Clear Frontend Cache
```bash
cd sensor-monitoring-frontend
rm -rf node_modules
rm -rf dist
npm install
```

### Reset Docker
```bash
# Remove all stopped containers
docker container prune

# Remove unused volumes
docker volume prune
```

---

## 📝 Git Commands (For Submission)

### Initialize Repositories
```bash
# Backend
cd sensor-monitoring-backend
git init
git add .
git commit -m "Initial commit: FastAPI backend with MQTT and MySQL"
git branch -M main
git remote add origin <your-backend-repo-url>
git push -u origin main

# Frontend
cd ../sensor-monitoring-frontend
git init
git add .
git commit -m "Initial commit: React dashboard with real-time monitoring"
git branch -M main
git remote add origin <your-frontend-repo-url>
git push -u origin main
```

---

## 🔍 Troubleshooting

### Port Already in Use
```bash
# Find process using port (Windows)
netstat -ano | findstr :8080
taskkill /PID <process-id> /F

# Find process using port (Linux/Mac)
lsof -i :8080
kill -9 <process-id>
```

### Reset Everything
```bash
# Stop all services
docker-compose down -v

# Remove all containers
docker-compose rm -f

# Restart
docker-compose up -d
```

### MQTT Not Connecting
```bash
# Check if Mosquitto is running
docker-compose ps mosquitto

# Check logs
docker-compose logs mosquitto

# Restart Mosquitto
docker-compose restart mosquitto
```

### Frontend Can't Connect to Backend
```bash
# Check backend is running
curl http://localhost:8080/health

# Check .env file
cat .env  # Should have VITE_API_BASE_URL=http://localhost:8080

# Restart frontend dev server
# Ctrl+C then npm run dev
```

---

## 📊 Useful URLs

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8080 |
| API Docs (Swagger) | http://localhost:8080/docs |
| API Docs (ReDoc) | http://localhost:8080/redoc |
| MQTT Broker | localhost:1883 |
| Node-RED | http://localhost:1880 |
| phpMyAdmin | http://localhost:8081 |

---

## 🎥 Video Recording

### Start Clean Demo
```bash
# 1. Reset database (optional)
docker-compose down -v
docker-compose up -d

# 2. Wait for services to be ready (~30 seconds)
docker-compose ps

# 3. Set up Node-RED flows (if not persistent)
# Open http://localhost:1880 and deploy flows

# 4. Start frontend
cd sensor-monitoring-frontend
npm run dev

# 5. Generate some test data
mosquitto_pub -h localhost -t "sensor/device1" -m '{"temperature":25,"humidity":60,"voltage":4.5,"current":1.2,"pressure":1010}'

# 6. Start recording!
```

---

## 💡 Pro Tips

### Watch Real-time Logs
```bash
# Multiple terminals side-by-side
Terminal 1: docker-compose logs -f backend
Terminal 2: docker-compose logs -f mosquitto
Terminal 3: npm run dev (in frontend directory)
```

### Quick Restart After Code Changes
```bash
# Backend (if you changed Python code)
docker-compose restart backend

# Frontend (hot reload automatic)
# Just save files, Vite handles it
```

### Generate Test Alerts
```bash
# Run this in a loop to generate continuous data
for i in {1..100}; do
  mosquitto_pub -h localhost -t "sensor/device$((RANDOM % 10 + 1))" -m "{\"temperature\":$((RANDOM % 40 + 20)),\"humidity\":$((RANDOM % 60 + 30)),\"voltage\":$((RANDOM % 3 + 3)),\"current\":$((RANDOM % 3)),\"pressure\":$((RANDOM % 100 + 950))}"
  sleep 2
done
```

---

**Quick Reference Complete! Copy-paste these commands as needed. 🚀**
