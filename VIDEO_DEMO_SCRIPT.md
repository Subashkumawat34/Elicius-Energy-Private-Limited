# Video Demo Script - IoT Sensor Monitoring System

**Total Duration**: ~5 minutes  
**Format**: Screen recording with voiceover

---

## 🎬 Script Breakdown

### 1. Introduction (30 seconds)

**Visual**: Show project folder structure

**Narration**:
> "Hello! I'm presenting my Full Stack IoT Sensor Monitoring System, built as part of the assessment. This project demonstrates real-time sensor data collection via MQTT, threshold-based alerting, and a modern React dashboard."

**On Screen**:
- Project folder showing both repositories
- Technology stack text overlay: FastAPI, React, MySQL, MQTT, Docker

> "The tech stack includes Python FastAPI for the backend, React with Vite for the frontend, MySQL database, Mosquitto MQTT broker, and everything is containerized with Docker."

---

### 2. Backend Architecture (90 seconds)

**Visual**: Terminal running docker-compose commands

**Narration**:
> "Let me start by launching all backend services using Docker Compose."

**Show**:
```bash
cd sensor-monitoring-backend
docker-compose up -d
docker-compose ps
```

> "This single command starts five services: MySQL database, Mosquitto MQTT broker, the FastAPI application, Node-RED for sensor simulation, and phpMyAdmin for database management."

**Visual**: Switch to browser - API documentation

> "The FastAPI backend provides a comprehensive REST API. Let me show you the interactive Swagger documentation at localhost:8080/docs."

**Demonstrate**:
1. Scroll through available endpoints
2. Expand `/api/sensor-data/latest` endpoint
3. Click "Try it out" and execute
4. Show JSON response

> "Here we have endpoints for sensor data retrieval, alerts management, and statistics. Notice the latest readings from all monitored topics."

**Visual**: Open phpMyAdmin (localhost:8081)

> "Let's look at the database structure. We have two main tables: sensor_data storing all raw incoming messages, and alerts tracking threshold violations."

**Show**:
- sensor_data table with records
- alerts table (if any alerts exist)

---

### 3. MQTT Simulation with Node-RED (45 seconds)

**Visual**: Open Node-RED (localhost:1880)

**Narration**:
> "For sensor simulation, I'm using Node-RED. The setup includes flows for 10 IoT devices, each publishing sensor data every 5 seconds."

**Show**:
- Node-RED flows (if deployed)
- Inject nodes → Function nodes → MQTT output
- Click on a function node to show code

> "Each flow generates five parameters: temperature, humidity, voltage, current, and pressure. Importantly, about 20% of messages intentionally violate thresholds to demonstrate the alerting system."

**Demonstrate**:
- Click inject button to manually trigger a message
- Show debug output (if debug nodes present)

---

### 4. Frontend Dashboard Tour (120 seconds)

**Visual**: Open React frontend (localhost:3000)

**Narration**:
> "Now let's explore the React frontend dashboard. The UI uses a modern glassmorphism design with TailwindCSS."

#### Dashboard Page

**Show**:
- Statistics cards at top
- Latest readings from all topics

> "The dashboard displays real-time statistics: total messages received, active alerts, monitored topics, and total alerts. Below, we see the latest sensor readings from each device with color-coded parameters."

**Point out**:
- Auto-refresh indicator (Live badge)
- Different colors for each parameter
- Real-time timestamp

#### Alerts Page

**Visual**: Click "Alerts" in navigation

> "The Alerts page shows all threshold violations. Each alert displays the severity level, violated parameters, and the actual values versus expected ranges."

**Demonstrate**:
- Point to severity badges (warning vs critical)
- Show violated parameters
- Use filter dropdown (severity filter)
- Click "Resolve" button on an alert

> "We can filter by severity, topic, or resolution status. The resolve functionality allows operators to acknowledge and close alerts."

#### Raw Data Page

**Visual**: Click "Raw Data" in navigation

> "Finally, the Raw Data page provides a complete tabular view of all sensor readings with advanced filtering capabilities."

**Demonstrate**:
- Show table with all parameters
- Use topic filter dropdown
- Show pagination controls
- Mention date/time filters

> "The table supports pagination, filtering by topic, and time-range selection for detailed analysis."

---

### 5. Live Alert Generation (45 seconds)

**Visual**: Terminal open alongside frontend

**Narration**:
> "Let me demonstrate the complete flow by publishing a threshold violation."

**Execute**:
```bash
mosquitto_pub -h localhost -t "sensor/device1" -m '{"temperature":55,"humidity":65,"voltage":4.5,"current":1.2,"pressure":1010}'
```

**Show**:
1. Command execution in terminal
2. Watch backend logs (docker-compose logs -f backend)
3. Switch to browser - show new alert appears in Alerts page
4. Return to Dashboard - stats updated

**Narration**:
> "I'm publishing a message with temperature at 55 degrees, which exceeds the 45-degree threshold. Within seconds, the backend processes this, generates an alert, and the dashboard updates showing the violation."

---

### 6. Deployment & Conclusion (30 seconds)

**Visual**: Show README or deployment guide file

**Narration**:
> "The project is production-ready with Docker containerization. I've documented deployment options including Railway for the backend, Vercel for the frontend, and various database hosting solutions."

**Show**:
- Scroll through DEPLOYMENT_GUIDE.md highlights
- Show docker-compose.yml structure

> "All code is modular, well-documented, and follows production best practices. Comprehensive README files cover setup, API documentation, and troubleshooting."

**Final Screen**: Show both repository folders

> "Thank you for reviewing my IoT Sensor Monitoring System. The complete code, documentation, and deployment guides are available in the GitHub repositories. The system successfully demonstrates real-time MQTT integration, threshold-based alerting, and a modern full-stack architecture."

---

## 📋 Pre-Recording Checklist

- [ ] Backend services running (`docker-compose up -d`)
- [ ] Frontend running (`npm run dev`)
- [ ] Node-RED flows deployed and publishing
- [ ] Some sensor data already in database
- [ ] At least one alert in the system
- [ ] Test MQTT publish command works
- [ ] Clear browser cache for clean demo
- [ ] Close unnecessary tabs/windows
- [ ] Prepare terminal commands in advance

## 🎥 Recording Tips

### Software
- **Windows**: OBS Studio, ShareX, or Windows Game Bar
- **Mac**: QuickTime or ScreenFlow
- **Cross-platform**: OBS Studio (free)

### Settings
- **Resolution**: 1920x1080 (1080p)
- **Frame Rate**: 30fps minimum
- **Audio**: Clear microphone, minimal background noise
- **Cursor**: Show cursor, enable click highlighting

### Presentation
- **Pace**: Speak clearly, not too fast
- **Transitions**: Smooth between sections
- **Pointing**: Use mouse to highlight important elements
- **Timing**: Aim for 4:30-4:45, leaving buffer

## 📤 Post-Recording

1. **Edit** (if needed):
   - Add intro/outro screens
   - Trim mistakes
   - Add annotations for clarity

2. **Export**:
   - Format: MP4
   - Quality: High (not compressed)
   - Max size: Check form requirements

3. **Upload**:
   - YouTube (unlisted)
   - Google Drive
   - Or platform specified in submission form

## 🎯 Key Points to Emphasize

1. **Complete Requirements**:
   - ✅ 5-10 MQTT topics
   - ✅ 5 sensor parameters
   - ✅ MySQL database storage
   - ✅ Threshold validation
   - ✅ Alert generation
   - ✅ React dashboard
   - ✅ Docker containerization

2. **Technical Excellence**:
   - Clean architecture
   - Production-ready code
   - Comprehensive documentation
   - Modern UI/UX

3. **Bonus Features**:
   - Auto-refresh
   - Advanced filtering
   - Responsive design
   - Multiple deployment options

---

**Good Luck with Your Recording! 🎬**
