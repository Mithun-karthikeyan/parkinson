import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { CssBaseline, Box } from '@mui/material';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './components/dashboard/Dashboard';
import DatasetExplorer from './components/dataset/DatasetExplorer';
import ModelExecution from './components/models/ModelExecution';
import MetricsComparison from './components/metrics/MetricsComparison';
import FeatureDashboard from './components/features/FeatureDashboard';
import Visualizations from './components/visualizations/Visualizations';
import './App.css';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Box sx={{ display: 'flex' }}>
          <MainLayout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dataset" element={<DatasetExplorer />} />
              <Route path="/models" element={<ModelExecution />} />
              <Route path="/metrics" element={<MetricsComparison />} />
              <Route path="/features" element={<FeatureDashboard />} />
              <Route path="/visualizations" element={<Visualizations />} />
            </Routes>
          </MainLayout>
        </Box>
      </Router>
    </ThemeProvider>
  );
}

export default App;
