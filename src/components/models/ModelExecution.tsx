import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  LinearProgress,
  Alert,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
} from '@mui/material';
import {
  PlayArrow as RunIcon,
  Stop as StopIcon,
  Settings as SettingsIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Pending as PendingIcon,
  Visibility as ViewIcon,
} from '@mui/icons-material';
import { SelectChangeEvent } from '@mui/material/Select';

interface ModelResult {
  id: string;
  modelName: string;
  channel: string;
  status: 'pending' | 'running' | 'completed' | 'error';
  accuracy?: number;
  precision?: number;
  recall?: number;
  f1Score?: number;
  timestamp?: Date;
  duration?: number;
  error?: string;
}

interface Model {
  id: string;
  name: string;
  type: 'classification' | 'clustering';
  description: string;
}

const ModelExecution: React.FC = () => {
  const [selectedModels, setSelectedModels] = useState<string[]>([]);
  const [selectedChannels, setSelectedChannels] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [results, setResults] = useState<ModelResult[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [currentTask, setCurrentTask] = useState<string>('');
  const [selectedResult, setSelectedResult] = useState<ModelResult | null>(null);
  const [detailsOpen, setDetailsOpen] = useState<boolean>(false);

  // Available models (based on the Streamlit project analysis)
  const models: Model[] = [
    { id: 'lr', name: 'Logistic Regression', type: 'classification', description: 'Linear classification model' },
    { id: 'lda', name: 'Linear Discriminant Analysis', type: 'classification', description: 'Linear dimensionality reduction and classification' },
    { id: 'qda', name: 'Quadratic Discriminant Analysis', type: 'classification', description: 'Quadratic classification model' },
    { id: 'nb', name: 'Naive Bayes', type: 'classification', description: 'Probabilistic classifier based on Bayes theorem' },
    { id: 'knn', name: 'K-Nearest Neighbors', type: 'classification', description: 'Instance-based learning algorithm' },
    { id: 'dt', name: 'Decision Tree', type: 'classification', description: 'Tree-based classification model' },
    { id: 'rf', name: 'Random Forest', type: 'classification', description: 'Ensemble of decision trees' },
    { id: 'svm', name: 'Support Vector Machine', type: 'classification', description: 'Margin-based classification' },
    { id: 'ada', name: 'AdaBoost', type: 'classification', description: 'Adaptive boosting classifier' },
    { id: 'gb', name: 'Gradient Boosting', type: 'classification', description: 'Gradient boosting classifier' },
    { id: 'bag', name: 'Bagging', type: 'classification', description: 'Bootstrap aggregating classifier' },
    { id: 'kmeans', name: 'K-Means', type: 'clustering', description: 'Centroid-based clustering' },
    { id: 'hierarchical', name: 'Hierarchical Clustering', type: 'clustering', description: 'Agglomerative clustering' },
    { id: 'dbscan', name: 'DBSCAN', type: 'clustering', description: 'Density-based clustering' },
    { id: 'gmm', name: 'Gaussian Mixture Model', type: 'clustering', description: 'Probabilistic clustering' },
    { id: 'meanshift', name: 'Mean Shift', type: 'clustering', description: 'Mode-seeking clustering' },
    { id: 'birch', name: 'BIRCH', type: 'clustering', description: 'Memory-efficient clustering' },
    { id: 'optics', name: 'OPTICS', type: 'clustering', description: 'Density-based clustering with varying densities' },
    { id: 'som', name: 'Self-Organizing Map', type: 'clustering', description: 'Neural network-based clustering' },
  ];

  // Available channels
  const channels = [
    'original',
    'RGB_R', 'RGB_G', 'RGB_B',
    'HSV_H', 'HSV_S', 'HSV_V',
    'LAB_L', 'LAB_A', 'LAB_B',
    'YUV_Y', 'YUV_U', 'YUV_V',
    'XYZ_X', 'XYZ_Y', 'XYZ_Z',
    'HLS_H', 'HLS_L', 'HLS_S',
    'YCrCb_Y', 'YCrCb_Cr', 'YCrCb_Cb',
    'Gray_I', 'Gray_L', 'Gray_V',
    'Gray_R', 'Gray_G', 'Gray_B',
  ];

  const handleModelSelection = (event: SelectChangeEvent<typeof selectedModels>) => {
    const value = event.target.value;
    setSelectedModels(typeof value === 'string' ? value.split(',') : value);
  };

  const handleChannelSelection = (event: SelectChangeEvent<typeof selectedChannels>) => {
    const value = event.target.value;
    setSelectedChannels(typeof value === 'string' ? value.split(',') : value);
  };

  const runModels = async () => {
    if (selectedModels.length === 0 || selectedChannels.length === 0) {
      return;
    }

    setIsRunning(true);
    setProgress(0);
    setResults([]);

    // Create tasks for all model-channel combinations
    const tasks: ModelResult[] = [];
    for (const modelId of selectedModels) {
      for (const channel of selectedChannels) {
        const model = models.find(m => m.id === modelId);
        tasks.push({
          id: `${modelId}_${channel}_${Date.now()}`,
          modelName: model?.name || modelId,
          channel,
          status: 'pending',
          timestamp: new Date(),
        });
      }
    }

    setResults(tasks);

    // Simulate running models
    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];
      setCurrentTask(`Running ${task.modelName} on ${task.channel} channel...`);
      
      // Update status to running
      setResults(prev => prev.map(r => 
        r.id === task.id ? { ...r, status: 'running' as const } : r
      ));

      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

      // Generate mock results
      const success = Math.random() > 0.1; // 90% success rate
      const mockResult: Partial<ModelResult> = success ? {
        status: 'completed',
        accuracy: 0.7 + Math.random() * 0.3,
        precision: 0.6 + Math.random() * 0.4,
        recall: 0.6 + Math.random() * 0.4,
        f1Score: 0.6 + Math.random() * 0.4,
        duration: 1000 + Math.random() * 3000,
      } : {
        status: 'error',
        error: 'Model training failed due to insufficient data',
      };

      // Update results
      setResults(prev => prev.map(r => 
        r.id === task.id ? { ...r, ...mockResult } : r
      ));

      // Update progress
      setProgress(((i + 1) / tasks.length) * 100);
    }

    setIsRunning(false);
    setCurrentTask('All models completed');
  };

  const stopExecution = () => {
    setIsRunning(false);
    setResults(prev => prev.map(r => 
      r.status === 'running' || r.status === 'pending' 
        ? { ...r, status: 'error' as const, error: 'Execution stopped by user' }
        : r
    ));
  };

  const viewResultDetails = (result: ModelResult) => {
    setSelectedResult(result);
    setDetailsOpen(true);
  };

  const getStatusIcon = (status: ModelResult['status']) => {
    switch (status) {
      case 'pending':
        return <PendingIcon color="action" />;
      case 'running':
        return <LinearProgress sx={{ width: 20 }} />;
      case 'completed':
        return <SuccessIcon color="success" />;
      case 'error':
        return <ErrorIcon color="error" />;
      default:
        return <PendingIcon color="action" />;
    }
  };

  const getStatusColor = (status: ModelResult['status']) => {
    switch (status) {
      case 'pending':
        return 'default';
      case 'running':
        return 'info';
      case 'completed':
        return 'success';
      case 'error':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Model Execution
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ mb: 3 }}>
        Run machine learning models against different color channel datasets
      </Typography>

      <Grid container spacing={3}>
        {/* Configuration Panel */}
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Execution Configuration
              </Typography>
              
              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Select Models</InputLabel>
                <Select
                  multiple
                  value={selectedModels}
                  onChange={handleModelSelection}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => {
                        const model = models.find(m => m.id === value);
                        return (
                          <Chip key={value} label={model?.name || value} size="small" />
                        );
                      })}
                    </Box>
                  )}
                >
                  <MenuItem value="" disabled>
                    <em>Classification Models</em>
                  </MenuItem>
                  {models.filter(m => m.type === 'classification').map((model) => (
                    <MenuItem key={model.id} value={model.id}>
                      {model.name}
                    </MenuItem>
                  ))}
                  <MenuItem value="" disabled>
                    <em>Clustering Models</em>
                  </MenuItem>
                  {models.filter(m => m.type === 'clustering').map((model) => (
                    <MenuItem key={model.id} value={model.id}>
                      {model.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl fullWidth sx={{ mb: 2 }}>
                <InputLabel>Select Channels</InputLabel>
                <Select
                  multiple
                  value={selectedChannels}
                  onChange={handleChannelSelection}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => (
                        <Chip key={value} label={value} size="small" />
                      ))}
                    </Box>
                  )}
                >
                  {channels.map((channel) => (
                    <MenuItem key={channel} value={channel}>
                      {channel}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <Box display="flex" gap={1}>
                <Button
                  variant="contained"
                  onClick={runModels}
                  disabled={isRunning || selectedModels.length === 0 || selectedChannels.length === 0}
                  startIcon={<RunIcon />}
                  fullWidth
                >
                  Run Models
                </Button>
                {isRunning && (
                  <Button
                    variant="outlined"
                    onClick={stopExecution}
                    startIcon={<StopIcon />}
                    color="error"
                  >
                    Stop
                  </Button>
                )}
              </Box>

              {isRunning && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" gutterBottom>
                    Progress: {Math.round(progress)}%
                  </Typography>
                  <LinearProgress variant="determinate" value={progress} />
                  <Typography variant="caption" sx={{ mt: 1, display: 'block' }}>
                    {currentTask}
                  </Typography>
                </Box>
              )}

              {selectedModels.length > 0 && selectedChannels.length > 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  Will execute {selectedModels.length * selectedChannels.length} model-channel combinations
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Results Panel */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Execution Results ({results.length})
              </Typography>
              
              {results.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No models have been executed yet. Configure and run models to see results here.
                </Typography>
              ) : (
                <TableContainer component={Paper} variant="outlined">
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Status</TableCell>
                        <TableCell>Model</TableCell>
                        <TableCell>Channel</TableCell>
                        <TableCell align="right">Accuracy</TableCell>
                        <TableCell align="right">F1 Score</TableCell>
                        <TableCell align="center">Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {results.map((result) => (
                        <TableRow key={result.id}>
                          <TableCell>
                            <Box display="flex" alignItems="center" gap={1}>
                              {getStatusIcon(result.status)}
                              <Chip
                                label={result.status}
                                size="small"
                                color={getStatusColor(result.status) as any}
                              />
                            </Box>
                          </TableCell>
                          <TableCell>{result.modelName}</TableCell>
                          <TableCell>{result.channel}</TableCell>
                          <TableCell align="right">
                            {result.accuracy ? (result.accuracy * 100).toFixed(1) + '%' : '-'}
                          </TableCell>
                          <TableCell align="right">
                            {result.f1Score ? (result.f1Score * 100).toFixed(1) + '%' : '-'}
                          </TableCell>
                          <TableCell align="center">
                            <IconButton
                              size="small"
                              onClick={() => viewResultDetails(result)}
                              disabled={result.status !== 'completed'}
                            >
                              <ViewIcon />
                            </IconButton>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Result Details Dialog */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="md">
        <DialogTitle>Model Result Details</DialogTitle>
        <DialogContent>
          {selectedResult && (
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Typography variant="h6" gutterBottom>
                  {selectedResult.modelName} - {selectedResult.channel}
                </Typography>
              </Grid>
              <Grid item xs={6}>
                <Typography variant="body2">
                  <strong>Status:</strong> {selectedResult.status}
                </Typography>
                <Typography variant="body2">
                  <strong>Timestamp:</strong> {selectedResult.timestamp?.toLocaleString()}
                </Typography>
                {selectedResult.duration && (
                  <Typography variant="body2">
                    <strong>Duration:</strong> {(selectedResult.duration / 1000).toFixed(2)}s
                  </Typography>
                )}
              </Grid>
              <Grid item xs={6}>
                {selectedResult.status === 'completed' && (
                  <>
                    <Typography variant="body2">
                      <strong>Accuracy:</strong> {(selectedResult.accuracy! * 100).toFixed(2)}%
                    </Typography>
                    <Typography variant="body2">
                      <strong>Precision:</strong> {(selectedResult.precision! * 100).toFixed(2)}%
                    </Typography>
                    <Typography variant="body2">
                      <strong>Recall:</strong> {(selectedResult.recall! * 100).toFixed(2)}%
                    </Typography>
                    <Typography variant="body2">
                      <strong>F1 Score:</strong> {(selectedResult.f1Score! * 100).toFixed(2)}%
                    </Typography>
                  </>
                )}
                {selectedResult.error && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    {selectedResult.error}
                  </Alert>
                )}
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailsOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ModelExecution;
