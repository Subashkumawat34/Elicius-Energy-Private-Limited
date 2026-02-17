/**
 * API Service for backend communication
 */
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Sensor Data API
export const sensorDataAPI = {
    // Get latest readings per topic
    getLatestReadings: async () => {
        const response = await api.get('/api/sensor-data/latest');
        return response.data;
    },

    // Get all sensor data with pagination and filters
    getSensorData: async (params = {}) => {
        const response = await api.get('/api/sensor-data', { params });
        return response.data;
    },

    // Get all unique topics
    getTopics: async () => {
        const response = await api.get('/api/sensor-data/topics');
        return response.data;
    },

    // Get specific sensor data by ID
    getSensorDataById: async (id) => {
        const response = await api.get(`/api/sensor-data/${id}`);
        return response.data;
    },
};

// Alerts API
export const alertsAPI = {
    // Get all alerts with pagination and filters
    getAlerts: async (params = {}) => {
        const response = await api.get('/api/alerts', { params });
        return response.data;
    },

    // Get active alerts only
    getActiveAlerts: async () => {
        const response = await api.get('/api/alerts/active');
        return response.data;
    },

    // Resolve an alert
    resolveAlert: async (alertId) => {
        const response = await api.post(`/api/alerts/${alertId}/resolve`);
        return response.data;
    },

    // Get statistics
    getStatistics: async () => {
        const response = await api.get('/api/alerts/statistics');
        return response.data;
    },
};

// Health check
export const healthAPI = {
    checkHealth: async () => {
        const response = await api.get('/health');
        return response.data;
    },
};

export default api;
