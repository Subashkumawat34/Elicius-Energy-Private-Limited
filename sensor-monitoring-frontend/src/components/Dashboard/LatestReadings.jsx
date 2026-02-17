import React from 'react';

const LatestReadings = ({ readingsData }) => {
    if (!readingsData || readingsData.length === 0) {
        return (
            <div className="glass-dark rounded-xl p-6">
                <h2 className="text-xl font-bold text-white mb-4">Latest Sensor Readings</h2>
                <div className="text-gray-400 text-center py-8">
                    No sensor data available
                </div>
            </div>
        );
    }

    const getParameterColor = (param, value, thresholds) => {
        // Simple color coding based on parameter name
        if (!value) return 'text-gray-400';
        return 'text-white';
    };

    return (
        <div className="glass-dark rounded-xl p-6 animate-fade-in">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-white">Latest Sensor Readings</h2>
                <span className="text-sm text-gray-400">Real-time updates</span>
            </div>

            <div className="space-y-4">
                {readingsData.map((reading, index) => (
                    <div
                        key={index}
                        className="bg-white/5 rounded-lg p-4 border border-white/10 hover:bg-white/10 transition-colors"
                    >
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold text-blue-400">{reading.topic}</h3>
                            <span className="text-xs text-gray-400">
                                {new Date(reading.latest_data.timestamp).toLocaleTimeString()}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                            <div className="bg-gradient-to-br from-red-500/20 to-red-600/20 rounded-lg p-3 border border-red-500/30">
                                <p className="text-xs text-gray-400 mb-1">Temperature</p>
                                <p className="text-lg font-bold text-white">
                                    {reading.latest_data.temperature?.toFixed(1) ?? 'N/A'}°C
                                </p>
                            </div>

                            <div className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 rounded-lg p-3 border border-blue-500/30">
                                <p className="text-xs text-gray-400 mb-1">Humidity</p>
                                <p className="text-lg font-bold text-white">
                                    {reading.latest_data.humidity?.toFixed(1) ?? 'N/A'}%
                                </p>
                            </div>

                            <div className="bg-gradient-to-br from-yellow-500/20 to-yellow-600/20 rounded-lg p-3 border border-yellow-500/30">
                                <p className="text-xs text-gray-400 mb-1">Voltage</p>
                                <p className="text-lg font-bold text-white">
                                    {reading.latest_data.voltage?.toFixed(2) ?? 'N/A'}V
                                </p>
                            </div>

                            <div className="bg-gradient-to-br from-green-500/20 to-green-600/20 rounded-lg p-3 border border-green-500/30">
                                <p className="text-xs text-gray-400 mb-1">Current</p>
                                <p className="text-lg font-bold text-white">
                                    {reading.latest_data.current?.toFixed(2) ?? 'N/A'}A
                                </p>
                            </div>

                            <div className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 rounded-lg p-3 border border-purple-500/30">
                                <p className="text-xs text-gray-400 mb-1">Pressure</p>
                                <p className="text-lg font-bold text-white">
                                    {reading.latest_data.pressure?.toFixed(0) ?? 'N/A'} hPa
                                </p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default LatestReadings;
