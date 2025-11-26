import React, { useState, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  LinearProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  PlayArrow as RunIcon,
  CheckCircle as SuccessIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';

interface ModelResult {
  id: string;
  name: string;
  type: 'classification' | 'clustering';
  prediction: 'normal' | 'parkinson' | 'unknown';
  confidence: number;
  processingTime: number;
  status: 'pending' | 'running' | 'completed' | 'error';
  error?: string;
}

interface UploadedImage {
  file: File;
  url: string;
  name: string;
  size: number;
  type: string;
}

const ImageUploadTester: React.FC = () => {
  const [uploadedImage, setUploadedImage] = useState<UploadedImage | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [results, setResults] = useState<ModelResult[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const [currentModel, setCurrentModel] = useState<string>('');
  const [showResults, setShowResults] = useState<boolean>(false);
  const [selectedChannel, setSelectedChannel] = useState<string>('original');

  // 19 Models as specified
  const models = [
    { id: 'lr', name: 'Logistic Regression', type: 'classification' as const },
    { id: 'lda', name: 'Linear Discriminant Analysis', type: 'classification' as const },
    { id: 'qda', name: 'Quadratic Discriminant Analysis', type: 'classification' as const },
    { id: 'nb', name: 'Naive Bayes', type: 'classification' as const },
    { id: 'knn', name: 'K-Nearest Neighbors', type: 'classification' as const },
    { id: 'dt', name: 'Decision Tree', type: 'classification' as const },
    { id: 'rf', name: 'Random Forest', type: 'classification' as const },
    { id: 'svm', name: 'Support Vector Machine', type: 'classification' as const },
    { id: 'ada', name: 'AdaBoost', type: 'classification' as const },
    { id: 'gb', name: 'Gradient Boosting', type: 'classification' as const },
    { id: 'bag', name: 'Bagging', type: 'classification' as const },
    { id: 'kmeans', name: 'K-Means', type: 'clustering' as const },
    { id: 'hierarchical', name: 'Hierarchical Clustering', type: 'clustering' as const },
    { id: 'dbscan', name: 'DBSCAN', type: 'clustering' as const },
    { id: 'gmm', name: 'Gaussian Mixture Model', type: 'clustering' as const },
    { id: 'meanshift', name: 'Mean Shift', type: 'clustering' as const },
    { id: 'birch', name: 'BIRCH', type: 'clustering' as const },
    { id: 'optics', name: 'OPTICS', type: 'clustering' as const },
    { id: 'som', name: 'Self-Organizing Map', type: 'clustering' as const },
  ];

  const channels = ['original', 'RGB_R', 'RGB_G', 'RGB_B', 'HSV_H', 'HSV_S', 'HSV_V', 'LAB_L', 'LAB_A', 'LAB_B'];

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      setUploadedImage({
        file,
        url: imageUrl,
        name: file.name,
        size: file.size,
        type: file.type,
      });
      setResults([]);
      setShowResults(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp']
    },
    multiple: false,
  });

  const runAllModels = async () => {
    if (!uploadedImage) return;

    setIsProcessing(true);
    setProgress(0);
    setResults([]);

    // Initialize results
    const initialResults: ModelResult[] = models.map(model => ({
      id: model.id,
      name: model.name,
      type: model.type,
      prediction: 'unknown' as const,
      confidence: 0,
      processingTime: 0,
      status: 'pending' as const,
    }));

    setResults(initialResults);

    // Simulate processing each model
    for (let i = 0; i < models.length; i++) {
      const model = models[i];
      setCurrentModel(model.name);

      // Update status to running
      setResults(prev => prev.map(r => 
        r.id === model.id ? { ...r, status: 'running' as const } : r
      ));

      // Simulate processing time
      const processingTime = 1000 + Math.random() * 2000;
      await new Promise(resolve => setTimeout(resolve, processingTime));

      // Generate mock results
      const success = Math.random() > 0.05; // 95% success rate
      const prediction = success ? (Math.random() > 0.6 ? 'normal' : 'parkinson') : 'unknown';
      const confidence = success ? 0.6 + Math.random() * 0.4 : 0;

      const result: Partial<ModelResult> = success ? {
        status: 'completed',
        prediction: prediction as 'normal' | 'parkinson',
        confidence,
        processingTime: Math.round(processingTime),
      } : {
        status: 'error',
        error: 'Model processing failed',
        processingTime: Math.round(processingTime),
      };

      // Update results
      setResults(prev => prev.map(r => 
        r.id === model.id ? { ...r, ...result } : r
      ));

      // Update progress
      setProgress(((i + 1) / models.length) * 100);
    }

    setIsProcessing(false);
    setShowResults(true);
    setCurrentModel('');
  };

  const getStatusIcon = (status: ModelResult['status']) => {
    switch (status) {
      case 'completed':
        return <SuccessIcon color="success" />;
      case 'error':
        return <ErrorIcon color="error" />;
      case 'running':
        return <LinearProgress sx={{ width: 20 }} />;
      default:
        return <InfoIcon color="action" />;
    }
  };

  const getPredictionChip = (result: ModelResult) => {
    if (result.status !== 'completed') return null;
    
    return (
      <Chip
        label={`${result.prediction} (${(result.confidence * 100).toFixed(1)}%)`}
        color={result.prediction === 'parkinson' ? 'error' : 'success'}
        size="small"
      />
    );
  };

  const getConsensus = () => {
    const completedResults = results.filter(r => r.status === 'completed');
    if (completedResults.length === 0) return null;

    const parkinsonVotes = completedResults.filter(r => r.prediction === 'parkinson').length;
    const normalVotes = completedResults.filter(r => r.prediction === 'normal').length;
    
    const totalVotes = parkinsonVotes + normalVotes;
    const majorityPrediction = parkinsonVotes > normalVotes ? 'parkinson' : 'normal';
    const confidence = Math.max(parkinsonVotes, normalVotes) / totalVotes;

    return {
      prediction: majorityPrediction,
      confidence,
      parkinsonVotes,
      normalVotes,
      totalVotes
    };
  };

  return (
    <Box>
      <Typography variant="h5" gutterBottom>
        Single Image Testing
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ mb: 3 }}>
        Upload an image to test with all 19 machine learning models for Parkinson's disease detection
      </Typography>

      {/* Image Upload */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box
            {...getRootProps()}
            sx={{
              border: '2px dashed #ccc',
              borderRadius: 2,
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
              backgroundColor: isDragActive ? 'action.hover' : 'background.paper',
              '&:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          >
            <input {...getInputProps()} />
            <UploadIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
            {isDragActive ? (
              <Typography variant="body1">Drop the image here...</Typography>
            ) : (
              <>
                <Typography variant="body1" gutterBottom>
                  Drag & drop an image here, or click to select
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Supported formats: JPEG, PNG, GIF, BMP
                </Typography>
              </>
            )}
          </Box>

          {uploadedImage && (
            <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
              <img
                src={uploadedImage.url}
                alt={uploadedImage.name}
                style={{
                  width: 120,
                  height: 120,
                  objectFit: 'cover',
                  borderRadius: 8,
                }}
              />
              <Box>
                <Typography variant="subtitle2">{uploadedImage.name}</Typography>
                <Typography variant="body2" color="text.secondary">
                  Size: {(uploadedImage.size / 1024).toFixed(1)} KB
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Type: {uploadedImage.type}
                </Typography>
              </Box>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Channel Selection */}
      {uploadedImage && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <FormControl sx={{ minWidth: 200, mr: 2 }}>
              <InputLabel>Color Channel</InputLabel>
              <Select
                value={selectedChannel}
                label="Color Channel"
                onChange={(e) => setSelectedChannel(e.target.value)}
              >
                {channels.map((channel) => (
                  <MenuItem key={channel} value={channel}>
                    {channel}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            
            <Button
              variant="contained"
              onClick={runAllModels}
              disabled={!uploadedImage || isProcessing}
              startIcon={<RunIcon />}
              size="large"
            >
              Run All 19 Models
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Progress */}
      {isProcessing && (
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Processing... ({Math.round(progress)}%)
            </Typography>
            <LinearProgress variant="determinate" value={progress} sx={{ mb: 1 }} />
            <Typography variant="body2" color="text.secondary">
              Current: {currentModel}
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Consensus Results */}
      {showResults && getConsensus() && (
        <Alert 
          severity={getConsensus()?.prediction === 'parkinson' ? 'warning' : 'success'} 
          sx={{ mb: 3 }}
        >
          <Typography variant="h6">
            Consensus Prediction: {getConsensus()?.prediction?.toUpperCase()}
          </Typography>
          <Typography variant="body2">
            Confidence: {((getConsensus()?.confidence || 0) * 100).toFixed(1)}% 
            ({getConsensus()?.parkinsonVotes} Parkinson, {getConsensus()?.normalVotes} Normal out of {getConsensus()?.totalVotes} successful predictions)
          </Typography>
        </Alert>
      )}

      {/* Detailed Results */}
      {results.length > 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Model Results ({results.filter(r => r.status === 'completed').length}/{results.length} completed)
            </Typography>
            
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Status</TableCell>
                    <TableCell>Model</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Prediction</TableCell>
                    <TableCell align="right">Processing Time (ms)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {results.map((result) => (
                    <TableRow key={result.id}>
                      <TableCell>
                        {getStatusIcon(result.status)}
                      </TableCell>
                      <TableCell>{result.name}</TableCell>
                      <TableCell>
                        <Chip label={result.type} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        {result.status === 'error' ? (
                          <Chip label="Error" color="error" size="small" />
                        ) : (
                          getPredictionChip(result)
                        )}
                      </TableCell>
                      <TableCell align="right">
                        {result.processingTime > 0 ? result.processingTime : '-'}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default ImageUploadTester;
