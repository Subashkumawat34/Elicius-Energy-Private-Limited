import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Layout/Navbar';
import Dashboard from './components/Dashboard/Dashboard';
import AlertsPage from './components/Alerts/AlertsPage';
import RawDataPage from './components/RawData/RawDataPage';
import './index.css';

function App() {
    return (
        <Router>
            <div className="min-h-screen">
                <Navbar />
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/alerts" element={<AlertsPage />} />
                    <Route path="/data" element={<RawDataPage />} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;
