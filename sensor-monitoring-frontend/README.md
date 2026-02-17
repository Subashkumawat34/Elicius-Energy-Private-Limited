# IoT Sensor Monitoring - Frontend

A modern React dashboard for real-time IoT sensor data visualization with alerts management and data analysis capabilities.

## 🚀 Features

- **Real-time Dashboard**: Live sensor readings with auto-refresh every 5 seconds
- **Statistics Overview**: Total messages, active alerts, monitored topics
- **Alerts Management**: View, filter, and resolve threshold violation alerts
- **Raw Data View**: Complete sensor data history with advanced filtering
- **Responsive Design**: Optimized for desktop and tablet devices
- **Modern UI**: Glassmorphism effects, gradient designs, smooth animations

## 📋 Tech Stack

- **Framework**: React 18.3.1
- **Build Tool**: Vite 5.4.2
- **Routing**: React Router DOM 6.26.0
- **HTTP Client**: Axios 1.7.7
- **Charts**: Recharts 2.12.7
- **Styling**: TailwindCSS 3.4.11

## 🏗️ Project Structure

```
src/
├── components/
│   ├── Dashboard/
│   │   ├── Dashboard.jsx         # Main dashboard page
│   │   ├── StatCard.jsx          # Statistics card component
│   │   └── LatestReadings.jsx    # Latest readings display
│   ├── Alerts/
│   │   └── AlertsPage.jsx        # Alerts management page
│   ├── RawData/
│   │   └── RawDataPage.jsx       # Raw data view page
│   └── Layout/
│       └── Navbar.jsx            # Navigation bar
├── services/
│   └── api.js                    # API service layer
├── hooks/
│   └── usePolling.js             # Auto-refresh hook
├── App.jsx                       # Main app component
├── main.jsx                      # Entry point
└── index.css                     # Global styles
```

## 📊 Pages

### 1. Dashboard (`/`)
- **Statistics Cards**: Total messages, active alerts, topics monitored, total alerts
- **Latest Readings**: Real-time sensor data from all topics
- **Auto-refresh**: Updates every 5 seconds
- **Color-coded Parameters**: Each sensor parameter has distinct colors

### 2. Alerts Page (`/alerts`)
- **Alerts Table**: All threshold violation alerts
- **Filtering**: By severity (warning/critical), status (active/resolved), topic
- **Highlighting**: Color-coded severity badges
- **Violated Parameters**: Clear display of which parameters exceeded thresholds
- **Resolve Functionality**: Mark alerts as resolved
- **Pagination**: 20 alerts per page

### 3. Raw Data Page (`/data`)
- **Complete Data Table**: All sensor readings in tabular format
- **Advanced Filtering**: By topic, start time, end time
- **Pagination**: 50 records per page
- **Sortable Columns**: Organized by timestamp (newest first)
- **Export Ready**: Data structure suitable for CSV export

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm/yarn
- Backend service running on `http://localhost:8080`

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd sensor-monitoring-frontend
```

2. **Install dependencies**
```bash
npm install
```

3. **Configure environment**
```bash
cp .env.example .env
# Edit .env to set backend API URL if different
```

4. **Start development server**
```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file:

```env
VITE_API_BASE_URL=http://localhost:8080
```

For production, update the API URL to your deployed backend.

## 🎨 Design System

### Color Palette
- **Primary**: Blue gradient (#667eea to #764ba2)
- **Alert Colors**: 
  - Critical: Red (#ef4444)
  - Warning: Yellow (#eab308)
  - Success: Green (#22c55e)
- **Dark Theme**: Slate (#0f172a, #1e293b, #334155)

### Glassmorphism
```css
.glass-dark {
  background: rgba(15, 23, 42, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

### Animations
- Fade-in: 0.5s ease-in-out
- Slide-up: 0.5s ease-out
- Pulse: 3s infinite
- Hover scales: 1.05

## 📡 API Integration

The frontend connects to the backend API for:

### Sensor Data
```javascript
// Get latest readings
await sensorDataAPI.getLatestReadings();

// Get all data with pagination
await sensorDataAPI.getSensorData({
  page: 1,
  page_size: 50,
  topic: 'sensor/device1',
  start_time: '2024-01-01T00:00:00',
  end_time: '2024-01-31T23:59:59'
});
```

### Alerts
```javascript
// Get alerts with filters
await alertsAPI.getAlerts({
  page: 1,
  page_size: 20,
  severity: 'critical',
  resolved: false
});

// Resolve alert
await alertsAPI.resolveAlert(alertId);

// Get statistics
await alertsAPI.getStatistics();
```

## 🔄 Auto-Refresh

Uses custom `usePolling` hook for real-time updates:

```javascript
const { isPolling, setIsPolling } = usePolling(fetchData, 5000);
```

- Dashboard: 5-second refresh
- Alerts: 10-second refresh
- Pause/Resume capability

## 📱 Responsive Design

- **Desktop**: Full layout with all features
- **Tablet**: Adjusted grid layouts
- **Mobile**: Optimized for larger phones (future enhancement)

Breakpoints:
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px

## 🎯 Features Showcase

### Real-Time Updates
All pages auto-refresh to show latest data without manual reload.

### Advanced Filtering
- Topic-based filtering
- Time-range selection
- Severity and status filters
- Combined filter options

### Pagination
- Configurable page sizes
- Page navigation
- Total records display
- Current page indicator

### Visual Hierarchy
- Color-coded severity levels
- Gradient backgrounds
- Icon usage for quick recognition
- Status badges

## 🚀 Deployment Options

### Option 1: Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
npm run build
vercel --prod
```

### Option 2: Netlify

```bash
# Build
npm run build

# Deploy dist/ folder via Netlify CLI or web UI
netlify deploy --prod --dir=dist
```

### Option 3: GitHub Pages

```bash
# Update vite.config.js with base path
# Build and deploy
npm run build
# Push dist/ to gh-pages branch
```

### Option 4: Docker

```dockerfile
FROM node:18-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

## 🛠️ Development

### Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run ESLint (if configured)
```

### Code Structure Guidelines

- Components: One component per file
- State Management: React hooks (useState, useEffect)
- API Calls: Centralized in services/api.js
- Styling: Tailwind utility classes + custom CSS
- Error Handling: Try-catch with user-friendly messages

## 🔍 Troubleshooting

### Backend Connection Issues

If you see "Network Error" or "ERR_CONNECTION_REFUSED":

1. Verify backend is running on port 8080
2. Check CORS settings in backend
3. Update `.env` with correct API URL

### Build Errors

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## 📊 Performance Optimization

- **Code Splitting**: React.lazy for route-based splitting
- **Memoization**: Use useMemo for expensive computations
- **Debouncing**: Filter inputs debounced to reduce API calls
- **Pagination**: Limit data fetched per request

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

Created for educational purposes as part of a Full Stack Developer assessment.

## 👨‍💻 Author

Created as part of Full Stack Developer (React + Python Backend) Assessment

---

**Note**: This frontend is designed to work with the FastAPI backend. Ensure both services are running for full functionality.
