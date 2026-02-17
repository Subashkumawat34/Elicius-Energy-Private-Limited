import React, { useState, useEffect } from 'react';
import { sensorDataAPI } from '../../services/api';

const RawDataPage = () => {
    const [sensorData, setSensorData] = useState([]);
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [filter, setFilter] = useState({
        topic: '',
        startTime: '',
        endTime: '',
    });
    const [pagination, setPagination] = useState({
        page: 1,
        pageSize: 50,
        total: 0,
        totalPages: 0,
    });

    const fetchTopics = async () => {
        try {
            const topicsData = await sensorDataAPI.getTopics();
            setTopics(topicsData);
        } catch (err) {
            console.error('Error fetching topics:', err);
        }
    };

    const fetchSensorData = async () => {
        try {
            setError(null);

            const params = {
                page: pagination.page,
                page_size: pagination.pageSize,
                ...(filter.topic && { topic: filter.topic }),
                ...(filter.startTime && { start_time: new Date(filter.startTime).toISOString() }),
                ...(filter.endTime && { end_time: new Date(filter.endTime).toISOString() }),
            };

            const response = await sensorDataAPI.getSensorData(params);
            setSensorData(response.data || []);
            setPagination({
                page: response.page,
                pageSize: response.page_size,
                total: response.total,
                totalPages: response.total_pages,
            });

            setLoading(false);
        } catch (err) {
            console.error('Error fetching sensor data:', err);
            setError(err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTopics();
    }, []);

    useEffect(() => {
        fetchSensorData();
    }, [pagination.page, filter]);

    const handleApplyFilter = () => {
        setPagination({ ...pagination, page: 1 });
    };

    const handleResetFilter = () => {
        setFilter({ topic: '', startTime: '', endTime: '' });
        setPagination({ ...pagination, page: 1 });
    };

    if (loading && sensorData.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mb-4 mx-auto"></div>
                    <p className="text-white text-lg">Loading sensor data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Raw Sensor Data</h1>
                <p className="text-gray-400">Complete sensor data history with filtering</p>
            </div>

            {/* Filters */}
            <div className="glass-dark rounded-xl p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Topic</label>
                        <select
                            value={filter.topic}
                            onChange={(e) => setFilter({ ...filter, topic: e.target.value })}
                            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Topics</option>
                            {topics.map((topic) => (
                                <option key={topic} value={topic}>{topic}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">Start Time</label>
                        <input
                            type="datetime-local"
                            value={filter.startTime}
                            onChange={(e) => setFilter({ ...filter, startTime: e.target.value })}
                            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-400 mb-2">End Time</label>
                        <input
                            type="datetime-local"
                            value={filter.endTime}
                            onChange={(e) => setFilter({ ...filter, endTime: e.target.value })}
                            className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="flex items-end space-x-2">
                        <button
                            onClick={handleApplyFilter}
                            className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
                        >
                            Apply
                        </button>
                        <button
                            onClick={handleResetFilter}
                            className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
                        >
                            Reset
                        </button>
                    </div>
                </div>
            </div>

            {/* Data Table */}
            {error && (
                <div className="glass-dark rounded-xl p-6 mb-6 text-center">
                    <p className="text-red-400">⚠️ Error: {error}</p>
                </div>
            )}

            {sensorData.length === 0 ? (
                <div className="glass-dark rounded-xl p-12 text-center">
                    <p className="text-gray-400 text-lg">No sensor data found</p>
                </div>
            ) : (
                <>
                    <div className="glass-dark rounded-xl overflow-hidden mb-6">
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-white/5 border-b border-white/10">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">ID</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Topic</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Timestamp</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Temp (°C)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Humidity (%)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Voltage (V)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Current (A)</th>
                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Pressure (hPa)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/10">
                                    {sensorData.map((data) => (
                                        <tr key={data.id} className="hover:bg-white/5 transition-colors">
                                            <td className="px-4 py-3 text-sm text-gray-300">{data.id}</td>
                                            <td className="px-4 py-3 text-sm text-blue-400 font-medium">{data.topic}</td>
                                            <td className="px-4 py-3 text-sm text-gray-300">
                                                {new Date(data.timestamp).toLocaleString()}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-white font-mono">
                                                {data.temperature?.toFixed(2) ?? 'N/A'}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-white font-mono">
                                                {data.humidity?.toFixed(2) ?? 'N/A'}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-white font-mono">
                                                {data.voltage?.toFixed(2) ?? 'N/A'}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-white font-mono">
                                                {data.current?.toFixed(2) ?? 'N/A'}
                                            </td>
                                            <td className="px-4 py-3 text-sm text-white font-mono">
                                                {data.pressure?.toFixed(0) ?? 'N/A'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pagination */}
                    {pagination.totalPages > 1 && (
                        <div className="glass-dark rounded-xl p-4 flex items-center justify-between">
                            <div className="text-gray-400 text-sm">
                                Showing {((pagination.page - 1) * pagination.pageSize) + 1} to {Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total} records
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

export default RawDataPage;
