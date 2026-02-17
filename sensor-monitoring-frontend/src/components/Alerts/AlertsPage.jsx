import React, { useState, useEffect } from 'react';
import { alertsAPI } from '../../services/api';
import { usePolling } from '../../hooks/usePolling';

const AlertsPage = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState({
        severity: '',
        resolved: '',
        topic: '',
    });
    const [pagination, setPagination] = useState({
        page: 1,
        pageSize: 20,
        total: 0,
        totalPages: 0,
    });

    const fetchAlerts = async () => {
        try {
            setError(null);

            const params = {
                page: pagination.page,
                page_size: pagination.pageSize,
                ...(filter.severity && { severity: filter.severity }),
                ...(filter.resolved !== '' && { resolved: filter.resolved === 'true' }),
                ...(filter.topic && { topic: filter.topic }),
            };

            const response = await alertsAPI.getAlerts(params);
            setAlerts(response.data || []);
            setPagination({
                page: response.page,
                pageSize: response.page_size,
                total: response.total,
                totalPages: response.total_pages,
            });

            setLoading(false);
        } catch (err) {
            console.error('Error fetching alerts:', err);
            setError(err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, [pagination.page, filter]);

    // Auto-refresh every 10 seconds
    usePolling(fetchAlerts, 10000, [pagination.page, filter]);

    const handleResolveAlert = async (alertId) => {
        try {
            await alertsAPI.resolveAlert(alertId);
            fetchAlerts(); // Refresh the list
        } catch (err) {
            console.error('Error resolving alert:', err);
            alert('Failed to resolve alert');
        }
    };

    const getSeverityColor = (severity) => {
        return severity === 'critical'
            ? 'bg-red-500/20 border-red-500/30 text-red-400'
            : 'bg-yellow-500/20 border-yellow-500/30 text-yellow-400';
    };

    const getSeverityIcon = (severity) => {
        return severity === 'critical' ? '🔴' : '🟡';
    };

    if (loading && alerts.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mb-4 mx-auto"></div>
                    <p className="text-white text-lg">Loading alerts...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Alerts</h1>
                <p className="text-gray-400">Threshold violation alerts and warnings</p>
            </div>

            {/* Filters */}
            <div className="glass-dark rounded-xl p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Severity</label>
                        <select
                            value={filter.severity}
                            onChange={(e) => setFilter({ ...filter, severity: e.target.value })}
                            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Severities</option>
                            <option value="warning">Warning</option>
                            <option value="critical">Critical</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
                        <select
                            value={filter.resolved}
                            onChange={(e) => setFilter({ ...filter, resolved: e.target.value })}
                            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Statuses</option>
                            <option value="false">Active</option>
                            <option value="true">Resolved</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Topic</label>
                        <input
                            type="text"
                            value={filter.topic}
                            onChange={(e) => setFilter({ ...filter, topic: e.target.value })}
                            placeholder="Filter by topic"
                            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                </div>
            </div>

            {/* Alerts List */}
            {error && (
                <div className="glass-dark rounded-xl p-6 mb-6 text-center">
                    <p className="text-red-400">⚠️ Error: {error}</p>
                </div>
            )}

            {alerts.length === 0 ? (
                <div className="glass-dark rounded-xl p-12 text-center">
                    <p className="text-gray-400 text-lg">No alerts found</p>
                </div>
            ) : (
                <>
                    <div className="space-y-4 mb-6">
                        {alerts.map((alert) => (
                            <div
                                key={alert.id}
                                className="glass-dark rounded-xl p-6 border border-white/10 hover:border-white/20 transition-all"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-3">
                                            <span className="text-2xl">{getSeverityIcon(alert.severity)}</span>
                                            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getSeverityColor(alert.severity)}`}>
                                                {alert.severity.toUpperCase()}
                                            </span>
                                            {alert.resolved && (
                                                <span className="px-3 py-1 rounded-full text-sm font-medium bg-green-500/20 border border-green-500/30 text-green-400">
                                                    RESOLVED
                                                </span>
                                            )}
                                        </div>

                                        <div className="mb-3">
                                            <p className="text-lg font-semibold text-white mb-1">Topic: {alert.topic}</p>
                                            <p className="text-sm text-gray-400">
                                                {new Date(alert.timestamp).toLocaleString()}
                                            </p>
                                        </div>

                                        <div className="mb-3">
                                            <p className="text-sm font-medium text-gray-300 mb-2">Violated Parameters:</p>
                                            <div className="flex flex-wrap gap-2">
                                                {alert.violated_parameters.map((param, idx) => (
                                                    <span
                                                        key={idx}
                                                        className="px-3 py-1 bg-red-500/20 border border-red-500/30 rounded-lg text-red-300 text-sm font-medium"
                                                    >
                                                        {param}: {alert.actual_values[param]?.toFixed(2)}
                                                        {' '}
                                                        (Expected: {alert.threshold_values[param]?.min} - {alert.threshold_values[param]?.max})
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    {!alert.resolved && (
                                        <button
                                            onClick={() => handleResolveAlert(alert.id)}
                                            className="ml-4 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium"
                                        >
                                            Resolve
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="glass-dark rounded-xl p-4 flex items-center justify-between">
                            <div className="text-gray-400 text-sm">
                                Showing {((pagination.page - 1) * pagination.pageSize) + 1} to {Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total} alerts
                            </div>
                            <div className="flex space-x-2">
                                <button
                                    onClick={() => setPagination({ ...pagination, page: pagination.page - 1 })}
                                    disabled={pagination.page === 1}
                                    className="px-4 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                                >
                                    Previous
                                </button>
                                <span className="px-4 py-2 text-white">
                                    Page {pagination.page} of {pagination.totalPages}
                                </span>
                                <button
                                    onClick={() => setPagination({ ...pagination, page: pagination.page + 1 })}
                                    disabled={pagination.page >= pagination.totalPages}
                                    className="px-4 py-2 bg-white/10 hover:bg-white/20 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default AlertsPage;
