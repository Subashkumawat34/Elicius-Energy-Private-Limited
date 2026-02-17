# Complete Testing Guide - IoT Sensor Monitoring System

## 📋 Current Status
- ✅ Frontend: Running at http://localhost:3000
- ❌ Backend: Not running (needs Docker)

---

## 🎯 Step-by-Step Testing Instructions

### Step 1: Install Docker Desktop (15 minutes)

#### 1.1 Download Docker Desktop
1. Go to: https://www.docker.com/products/docker-desktop/
2. Click **"Download for Windows"**
3. Wait for download to complete (~500MB)

#### 1.2 Install Docker
1. Run the downloaded installer `Docker Desktop Installer.exe`
2. Follow installation wizard:
   - ✅ Use WSL 2 instead of Hyper-V (recommended)
   - ✅ Add shortcut to desktop
3. Click **Install**
4. **Restart your computer** when prompted

#### 1.3 Start Docker Desktop
1. After restart, launch **Docker Desktop**
2. Accept license agreement (if prompted)
3. Wait for Docker to start (you'll see green status in bottom-left)
4. You can minimize Docker Desktop (keep it running in background)

#### 1.4 Verify Docker Installation
Open PowerShell and run:
```powershell
docker --version
# Should show: Docker version 24.x.x or higher

docker compose version
# Should show: Docker Compose version v2.x.x
```

**If you see version numbers, Docker is ready!** ✅

---

### Step 2: Start Backend Services (5 minutes)

#### 2.1 Open New PowerShell/Terminal
Keep the frontend terminal running, open a **new terminal**

#### 2.2 Navigate to Backend Directory
```powershell
cd "C:\Users\dell\Desktop\Elicius Energy Private Limited\sensor-monitoring-backend"
```

#### 2.3 Start All Services
```powershell
docker compose up -d
```

**What this does:**
- Downloads required Docker images (first time only, ~2-3 minutes)
- Starts 5 services:
  - MySQL database
  - Mosquitto MQTT broker
  - FastAPI backend
  - Node-RED (MQTT simulator)
  - phpMyAdmin (database viewer)

#### 2.4 Watch Services Start
```powershell
docker compose ps
```

**Expected output:**
```
NAME                           STATUS
backend-backend-1              Up (healthy)
backend-mosquitto-1            Up
backend-mysql-1                Up (healthy)
backend-nodered-1              Up
backend-phpmyadmin-1           Up
```

**Wait 30-60 seconds** for all services to show "Up" or "Up (healthy)"

#### 2.5 Check Backend Logs
```powershell
docker compose logs -f backend
```

**Look for:**
- "Connected to MySQL database successfully"
- "MQTT client connected"
- "Application startup complete"

Press `Ctrl+C` to stop viewing logs (services keep running)

---

### Step 3: Test Backend API (2 minutes)

#### 3.1 Open Browser
Go to: **http://localhost:8080/docs**

**You should see:** Swagger UI with all API endpoints

#### 3.2 Test Health Endpoint
In browser: **http://localhost:8080/health**

**Expected response:**
```json
{
  "status": "healthy",
  "mqtt_connected": true,
  "database": "connected"
}
```

#### 3.3 Test Statistics Endpoint
1. In Swagger UI (http://localhost:8080/docs)
2. Find **GET /api/alerts/statistics**
3. Click **"Try it out"**
4. Click **"Execute"**

**Expected response:**
```json
{
  "total_messages": 0,
  "active_alerts": 0,
  "total_alerts": 0,
  "topics_monitored": 10,
  "latest_message_time": null
}
```

---

### Step 4: Set Up MQTT Simulation (3 minutes)

#### 4.1 Access Node-RED
Open browser: **http://localhost:1880**

#### 4.2 Import Flow (Simple Method)
1. Click **☰** menu (top-right)
2. Select **Import**
3. Paste this flow JSON:

```json
[{"id":"flow1","type":"tab","label":"Sensor Simulation"},{"id":"inject1","type":"inject","z":"flow1","name":"Device 1","repeat":"5","crontab":"","once":true,"topic":"","payload":"","payloadType":"date","x":120,"y":80,"wires":[["function1"]]},{"id":"function1","type":"function","z":"flow1","name":"Generate Data","func":"function random(min, max, tMin, tMax) {\n  if (Math.random() < 0.2) {\n    return Math.random() < 0.5 ? Math.random() * (tMin - min) + min : Math.random() * (max - tMax) + tMax;\n  }\n  return Math.random() * (tMax - tMin) + tMin;\n}\n\nmsg.payload = {\n  temperature: parseFloat(random(10, 60, 10, 45).toFixed(2)),\n  humidity: parseFloat(random(20, 100, 20, 80).toFixed(2)),\n  voltage: parseFloat(random(3, 5.5, 3.0, 5.5).toFixed(2)),\n  current: parseFloat(random(0, 3.5, 0.1, 3.0).toFixed(2)),\n  pressure: parseFloat(random(900, 1100, 950, 1050).toFixed(2))\n};\n\nreturn msg;","outputs":1,"x":300,"y":80,"wires":[["mqtt1"]]},{"id":"mqtt1","type":"mqtt out","z":"flow1","name":"sensor/device1","topic":"sensor/device1","qos":"0","retain":"false","broker":"broker1","x":500,"y":80,"wires":[]},{"id":"broker1","type":"mqtt-broker","name":"Mosquitto","broker":"mosquitto","port":"1883","clientid":"nodered"}]
```

4. Click **Import**
5. Click **Deploy** (top-right red button)

#### 4.3 Verify MQTT is Publishing
1. Add a **debug node** to the function output (optional)
2. Watch for messages in the debug panel

---

### Step 5: Test Complete System (5 minutes)

#### 5.1 Refresh Frontend
1. Go to: **http://localhost:3000**
2. You should see the Dashboard loading

#### 5.2 Check Dashboard
Look for:
- **Statistics Cards** showing numbers
- **Latest Readings** with sensor data
- **Live** indicator (green) in navbar

**If no data yet:** Wait 5-10 seconds for MQTT messages to arrive

#### 5.3 Generate Test Alert (Threshold Violation)
Open PowerShell and run:
```powershell
docker exec -it backend-mosquitto-1 mosquitto_pub -t "sensor/device1" -m "{\"temperature\":55,\"humidity\":60,\"voltage\":4.5,\"current\":1.2,\"pressure\":1010}"
```

**This sends:** Temperature = 55°C (exceeds 45°C threshold)

#### 5.4 Check Alerts Page
1. Click **Alerts** in navbar
2. Should see new alert with:
   - Red "Critical" or Yellow "Warning" badge
   - Violated parameter: temperature
   - Actual value: 55°C
   - Expected: max 45°C

#### 5.5 Check Raw Data Page
1. Click **Raw Data** in navbar
2. Should see table with all sensor readings
3. Try filters:
   - Topic filter: Select "sensor/device1"
   - Date filters: Set range
   - Click **Apply**

#### 5.6 Test Resolve Alert
1. Go back to **Alerts** page
2. Click **Resolve** button on an alert
3. Alert should disappear from active alerts

---

### Step 6: Verify Database (Optional)

#### 6.1 Access phpMyAdmin
1. Open: **http://localhost:8081**
2. Login:
   - **Server**: mysql
   - **Username**: root
   - **Password**: rootpassword

#### 6.2 Check Tables
1. Select **sensor_monitoring** database
2. Click on **sensor_data** table
   - Should see rows of sensor readings
3. Click on **alerts** table
   - Should see generated alerts

---

## ✅ Success Checklist

After completing all steps, verify:

- [ ] Docker Desktop running
- [ ] 5 Docker containers running (`docker compose ps`)
- [ ] Backend API accessible (http://localhost:8080/docs)
- [ ] Health check passes (http://localhost:8080/health)
- [ ] Node-RED running (http://localhost:1880)
- [ ] MQTT messages publishing (Node-RED flow deployed)
- [ ] Frontend loads (http://localhost:3000)
- [ ] Dashboard shows statistics
- [ ] Latest readings displaying
- [ ] Alert generated (from test command)
- [ ] Alerts page shows threshold violations
- [ ] Raw data page shows sensor readings
- [ ] Filters work on all pages

---

## 🎬 Recording the Demo

Once everything is working:

### Preparation
1. Clear browser cache/cookies
2. Close unnecessary browser tabs
3. Prepare screen recording software:
   - **OBS Studio** (free): https://obsproject.com/
   - **Windows Game Bar**: Press `Win + G`
   - **ShareX**: https://getsharex.com/

### Recording Checklist
- [ ] Browser at full screen (or maximize windows)
- [ ] Clear, audible microphone
- [ ] Follow VIDEO_DEMO_SCRIPT.md
- [ ] Show backend API documentation
- [ ] Show frontend Dashboard
- [ ] Generate and show an alert
- [ ] Show Alerts page
- [ ] Show Raw Data page
- [ ] Mention Docker setup and deployment options

---

## 🐛 Troubleshooting

### Docker Containers Not Starting
```powershell
# Check Docker is running
docker ps

# Restart containers
docker compose down
docker compose up -d

# View logs for specific service
docker compose logs -f mysql
docker compose logs -f backend
```

### Backend Can't Connect to Database
Wait 30-60 seconds after starting Docker Compose. MySQL takes time to initialize on first run.

### No Data in Frontend
1. Check backend is running: http://localhost:8080/health
2. Check Node-RED flow is deployed
3. Check backend logs: `docker compose logs -f backend`
4. Manually publish MQTT message (see Step 5.3)

### MQTT Messages Not Arriving
```powershell
# Check Mosquitto logs
docker compose logs -f mosquitto

# Test MQTT directly
docker exec -it backend-mosquitto-1 mosquitto_pub -t "sensor/test" -m "hello"
```

### Frontend Shows API Errors
1. Verify backend is accessible: http://localhost:8080/health
2. Check `.env` file has: `VITE_API_BASE_URL=http://localhost:8080`
3. Restart frontend: Press `Ctrl+C` then `npm run dev`

---

## 📞 Need Help?

If stuck at any step:
1. Check the error message carefully
2. Search error in Docker documentation
3. Restart Docker Desktop
4. Restart all services: `docker compose down` then `docker compose up -d`

---

## 🎯 Next: Create Video Demo

Once testing is complete and everything works, follow **VIDEO_DEMO_SCRIPT.md** to record your 5-minute demonstration!

**Good luck! 🚀**
