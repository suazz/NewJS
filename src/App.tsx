import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import JobDetails from './pages/JobDetails';
import PDFTemplates from './pages/PDFTemplates';
import NetworkTools from './pages/NetworkTools';
import LockTracker from './pages/LockTracker';
import SSTJobTracker from './pages/SSTJobTracker';
import InvoiceGenerator from './pages/InvoiceGenerator';
import Layout from './components/Layout';
import LoadingSpinner from './components/LoadingSpinner';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <LoginPage />;
  }

  return (
    <Router>
      <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/job/:jobId" element={<JobDetails />} />
                  <Route path="/pdf-templates" element={<PDFTemplates />} />
                  <Route path="/network-tools" element={<NetworkTools />} />
                  <Route path="/lock-tracker" element={<LockTracker />} />
                  <Route path="/sst-tracker" element={<SSTJobTracker />} />
                  <Route path="/invoice-generator" element={<InvoiceGenerator />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
      </Layout>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
