# Deployment Guide - IoT Sensor Monitoring System

Complete guide for deploying the full-stack IoT sensor monitoring application.

## 📋 Architecture Overview

- **Backend**: FastAPI (Python) with MQTT & MySQL
- **Frontend**: React (Vite) with TailwindCSS
- **Database**: MySQL 8.0
- **MQTT Broker**: Mosquitto
- **Monitoring**: Node-RED (optional)

## 🚀 Deployment Options

### Option 1: Docker Compose (Local/VM)

**Best for**: Development, testing, self-hosted deployment

#### Prerequisites
- Docker & Docker Compose installed
- Ports available: 1883, 3306, 8080, 8081, 1880

#### Steps

1. **Clone and prepare backend**
```bash
cd sensor-monitoring-backend
cp .env.example .env
# Edit .env if needed
```

2. **Start all services**
```bash
docker-compose up -d
```

3. **Verify services**
```bash
docker-compose ps
# All services should be "Up"
```

4. **Access applications**
- Backend API: http://localhost:8080
- API Docs: http://localhost:8080/docs
- phpMyAdmin: http://localhost:8081
- Node-RED: http://localhost:1880

5. **Set up Node-RED flows**
- Follow `NODE_RED_SETUP.md`
- Import flows and deploy

6. **Run frontend locally**
```bash
cd ../sensor-monitoring-frontend
npm install
npm run dev
```

---

### Option 2: Cloud Deployment (Recommended for Production)

#### Backend Deployment

##### Railway (Easiest)

1. **Create Railway account**: https://railway.app

2. **Deploy MySQL**
   - New Project → Add MySQL
   - Note connection details

3. **Deploy Backend**
   - New Service → GitHub Repo
   - Link to backend repository
   - Add environment variables:
     ```
     DB_HOST=<railway-mysql-host>
     DB_PORT=3306
     DB_USER=<railway-mysql-user>
     DB_PASSWORD=<railway-mysql-password>
     DB_NAME=<database-name>
     MQTT_BROKER=<mqtt-broker-url>
     MQTT_PORT=1883
     CORS_ORIGINS=https://your-frontend-domain.vercel.app
     ```
   - Deploy from Dockerfile

4. **Deploy MQTT Broker** (Options):
   - **HiveMQ Cloud**: Free tier at https://www.hivemq.com/cloud/
   - **CloudMQTT**: https://www.cloudmqtt.com/
   - **Self-hosted**: Deploy Mosquitto container on Railway

5. **Get backend URL**: `https://<your-app>.railway.app`

##### Alternative: Render

1. Create account at https://render.com
2. New Web Service → Connect GitHub repo
3. Configure:
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Add environment variables
4. Create MySQL database in Render or use external (PlanetScale, Aiven)

#### Frontend Deployment

##### Vercel (Recommended)

1. **Create account**: https://vercel.com

2. **Update environment**
   - Create `.env.production`:
   ```
   VITE_API_BASE_URL=https://your-backend.railway.app
   ```

3. **Deploy**
   ```bash
   npm install -g vercel
   npm run build
   vercel --prod
   ```
   
   Or connect GitHub repo in Vercel dashboard

4. **Configure environment variables** in Vercel dashboard:
   - `VITE_API_BASE_URL` = your backend URL

5. **Get frontend URL**: `https://your-app.vercel.app`

##### Alternative: Netlify

1. Create account at https://netlify.com
2. Connect GitHub repository
3. Build settings:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Add environment variable: `VITE_API_BASE_URL`

---

### Option 3: AWS Deployment (Advanced)

#### Backend on EC2

1. **Launch EC2 instance** (Ubuntu 22.04, t2.small minimum)

2. **Install Docker**
```bash
sudo apt update
sudo apt install docker.io docker-compose -y
sudo systemctl start docker
sudo usermod -aG docker ubuntu
```

3. **Deploy application**
```bash
git clone <repository>
cd sensor-monitoring-backend
cp .env.example .env
# Edit .env
docker-compose up -d
```

4. **Configure security group**
- Allow inbound: 80, 443, 8080 (backend), 1883 (MQTT)

5. **Set up reverse proxy** (Nginx)
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Frontend on S3 + CloudFront

1. Build frontend: `npm run build`
2. Upload `dist/` to S3 bucket
3. Enable static website hosting
4. Create CloudFront distribution
5. Update DNS records

#### Database on RDS

1. Create MySQL RDS instance
2. Configure security groups
3. Update backend `.env` with RDS endpoint

---

## 🔧 Configuration Checklist

### Backend Environment Variables

```env
# Database
DB_HOST=<database-host>
DB_PORT=3306
DB_USER=<username>
DB_PASSWORD=<password>
DB_NAME=sensor_monitoring

# MQTT
MQTT_BROKER=<mqtt-broker-url>
MQTT_PORT=1883
MQTT_USERNAME=<if-required>
MQTT_PASSWORD=<if-required>
MQTT_TOPICS=sensor/device1,sensor/device2,...,sensor/device10

# Thresholds (optional - defaults provided)
THRESHOLD_TEMPERATURE_MIN=10
THRESHOLD_TEMPERATURE_MAX=45
# ... etc

# Application
APP_HOST=0.0.0.0
APP_PORT=8080
CORS_ORIGINS=https://your-frontend.vercel.app,http://localhost:3000
```

### Frontend Environment Variables

```env
VITE_API_BASE_URL=https://your-backend.railway.app
```

---

## 🧪 Testing Deployment

1. **Backend Health Check**
```bash
curl https://your-backend-url.com/health
# Should return: {"status": "healthy", ...}
```

2. **Test API Endpoints**
```bash
curl https://your-backend-url.com/api/alerts/statistics
```

3. **Frontend Access**
- Open browser to frontend URL
- Check console for errors
- Verify data loads

4. **MQTT Connection**
```bash
mosquitto_pub -h <mqtt-broker> -t "sensor/device1" -m '{"temperature":25,"humidity":60,"voltage":4.5,"current":1.2,"pressure":1010}'
```

---

## 🐛 Troubleshooting

### CORS Errors

**Symptom**: Frontend shows network errors

**Solution**: Update backend `CORS_ORIGINS` to include frontend URL

### Database Connection Failed

**Check**:
- Database is running
- Connection credentials correct
- Network security rules allow connection

### MQTT Not Connecting

**Check**:
- MQTT broker is accessible
- Correct host and port
- Firewall allows port 1883

### Frontend Shows Error Loading Data

**Check**:
- Backend is running and accessible
- `VITE_API_BASE_URL` points to correct backend
- CORS configured properly

---

## 📊 Monitoring

### Application Logs

**Docker**:
```bash
docker-compose logs -f backend
docker-compose logs -f mysql
```

**Railway**: View logs in dashboard

**Render**: Logs tab in service dashboard

### Database Monitoring

- Use phpMyAdmin (local)
- Railway/Render database dashboards
- MySQL Workbench (connect remotely)

### MQTT Monitoring

```bash
# Subscribe to all sensor topics
mosquitto_sub -h <broker> -t "sensor/#" -v
```

---

## 🔒 Security Best Practices

1. **Environment Variables**
   - Never commit `.env` files
   - Use platform-specific secrets management

2. **Database**
   - Strong passwords
   - Limit access to specific IPs
   - Regular backups

3. **API**
   - Add rate limiting
   - Implement authentication (future enhancement)
   - Use HTTPS in production

4. **MQTT**
   - Enable authentication
   - Use TLS/SSL for encryption
   - Restrict topic permissions

---

## 💰 Cost Estimates

### Free Tier Options
- **Railway**: $5/month free credit
- **Vercel**: Unlimited personal projects
- **HiveMQ Cloud**: 100 connections free
- **Render**: Free web service + database
- **PlanetScale**: 5GB free MySQL

### Paid Production Setup (Monthly)
- **Railway**: ~$10-20 (backend + database)
- **Vercel**: Free (frontend)
- **HiveMQ**: $49 (or free tier)
- **Total**: ~$10-70/month depending on traffic

---

## 📚 Additional Resources

- [Railway Documentation](https://docs.railway.app/)
- [Vercel Documentation](https://vercel.com/docs)
- [Docker Documentation](https://docs.docker.com/)
- [FastAPI Deployment](https://fastapi.tiangolo.com/deployment/)
- [React Deployment](https://create-react-app.dev/docs/deployment/)

---

## ✅ Deployment Checklist

- [ ] Backend deployed and accessible
- [ ] Database created and connected
- [ ] MQTT broker configured
- [ ] Environment variables set
- [ ] Frontend deployed
- [ ] Frontend connects to backend
- [ ] Node-RED flows deployed (if using)
- [ ] Data flowing through system
- [ ] Alerts generating properly
- [ ] All three pages working
- [ ] SSL/HTTPS configured (production)
- [ ] Monitoring set up
- [ ] Backups configured

---

**Success!** Your IoT Sensor Monitoring System should now be fully deployed and operational!
