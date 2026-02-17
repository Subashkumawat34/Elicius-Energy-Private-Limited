import React, { useState, useEffect } from 'react';
import { alertsAPI } from '../../services/api';
import { usePolling } from '../../hooks/usePolling';
import StatCard from '../Dashboard/StatCard';
import LatestReadings from '../Dashboard/LatestReadings';

const Dashboard = () => {
    const [statistics, setStatistics] = useState(null);
    const [latestReadings, setLatestReadings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDashboardData = async () => {
        try {
            setError(null);

            // Fetch statistics
            const statsResponse = await alertsAPI.getStatistics();
            setStatistics(statsResponse);

            // Fetch latest readings
            const { sensorDataAPI } = await import('../../services/api');
            const readingsResponse = await sensorDataAPI.getLatestReadings();
            setLatestReadings(readingsResponse);

            setLoading(false);
        } catch (err) {
            console.error('Error fetching dashboard data:', err);
            setError(err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    // Auto-refresh every 5 seconds
    usePolling(fetchDashboardData, 5000);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mb-4 mx-auto"></div>
                    <p className="text-white text-lg">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="glass-dark rounded-xl p-8 text-center">
                    <p className="text-red-400 text-lg mb-2">⚠️ Error loading dashboard</p>
                    <p className="text-gray-400">{error}</p>
                    <button
                        onClick={fetchDashboardData}
                        className="mt-4 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
                <p className="text-gray-400">Real-time sensor monitoring and alerts</p>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatCard
                    title="Total Messages"
                    value={statistics?.total_messages?.toLocaleString() || '0'}
                    icon="📨"
                    color="blue"
                    subtitle="All sensor readings"
                />
                <StatCard
                    title="Active Alerts"
                    value={statistics?.active_alerts || '0'}
                    icon="🔔"
                    color="red"
                    subtitle="Unresolved violations"
                />
                <StatCard
                    title="Topics Monitored"
                    value={statistics?.topics_monitored || '0'}
                    icon="📡"
                    color="green"
                    subtitle="Active sensor sources"
                />
                <StatCard
                    title="Total Alerts"
                    value={statistics?.total_alerts || '0'}
                    icon="⚠️"
                    color="orange"
                    subtitle="All time alerts"
                />
            </div>

            {/* Latest Readings */}
            <LatestReadings readingsData={latestReadings} />
        </div>
    );
};

export default Dashboard;
