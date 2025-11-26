import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Alert,
} from '@mui/material';
import { Unstable_Grid2 as Grid } from '@mui/material';
import {
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  EmojiEvents as TrophyIcon,
} from '@mui/icons-material';
// import Plot from 'react-plotly.js';

interface MetricData {
  model: string;
  channel: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  specificity?: number;
  auc?: number;
}

interface RankingData {
  rank: number;
  model: string;
  channel: string;
  metric: string;
  value: number;
  improvement?: number;
}

const MetricsComparison: React.FC = () => {
  const [selectedMetric, setSelectedMetric] = useState<string>('accuracy');
  const [selectedView, setSelectedView] = useState<string>('ranking');
  const [tabValue, setTabValue] = useState<number>(0);
  const [metricsData, setMetricsData] = useState<MetricData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Mock data generation for demonstration
  useEffect(() => {
    const generateMockData = () => {
      const models = [
        'Logistic Regression', 'Linear Discriminant Analysis', 'Quadratic Discriminant Analysis',
        'Naive Bayes', 'K-Nearest Neighbors', 'Decision Tree', 'Random Forest',
        'Support Vector Machine', 'AdaBoost', 'Gradient Boosting', 'Bagging',
        'K-Means', 'Hierarchical Clustering', 'DBSCAN', 'Gaussian Mixture Model',
        'Mean Shift', 'BIRCH', 'OPTICS', 'Self-Organizing Map'
      ];

      const channels = [
        'original', 'RGB_R', 'RGB_G', 'RGB_B', 'HSV_H', 'HSV_S', 'HSV_V',
        'LAB_L', 'LAB_A', 'LAB_B', 'YUV_Y', 'YUV_U', 'YUV_V',
        'XYZ_X', 'XYZ_Y', 'XYZ_Z', 'HLS_H', 'HLS_L', 'HLS_S',
        'YCrCb_Y', 'YCrCb_Cr', 'YCrCb_Cb', 'Gray_I', 'Gray_L', 'Gray_V', 'Gray_R'
      ];

      const mockData: MetricData[] = [];
      
      models.forEach(model => {
        channels.forEach(channel => {
          const baseAccuracy = 0.6 + Math.random() * 0.35;
          const noise = (Math.random() - 0.5) * 0.1;
          
          mockData.push({
            model,
            channel,
            accuracy: Math.max(0.5, Math.min(0.98, baseAccuracy + noise)),
            precision: Math.max(0.4, Math.min(0.95, baseAccuracy + noise + (Math.random() - 0.5) * 0.05)),
            recall: Math.max(0.4, Math.min(0.95, baseAccuracy + noise + (Math.random() - 0.5) * 0.05)),
            f1Score: Math.max(0.4, Math.min(0.95, baseAccuracy + noise + (Math.random() - 0.5) * 0.05)),
            specificity: Math.max(0.4, Math.min(0.95, baseAccuracy + noise + (Math.random() - 0.5) * 0.05)),
            auc: Math.max(0.5, Math.min(0.98, baseAccuracy + noise + (Math.random() - 0.5) * 0.03)),
          });
        });
      });

      setMetricsData(mockData);
      setLoading(false);
    };

    generateMockData();
  }, []);

  // Get ranking data based on selected metric
  const getRankingData = (): RankingData[] => {
    const sortedData = [...metricsData]
      .sort((a, b) => (b[selectedMetric as keyof MetricData] as number) - (a[selectedMetric as keyof MetricData] as number))
      .slice(0, 50); // Top 50 for performance

    return sortedData.map((item, index) => ({
      rank: index + 1,
      model: item.model,
      channel: item.channel,
      metric: selectedMetric,
      value: item[selectedMetric as keyof MetricData] as number,
    }));
  };

  // Get best performing models per channel
  const getBestModelsPerChannel = () => {
    const channelBest: { [key: string]: MetricData } = {};
    
    metricsData.forEach(item => {
      if (!channelBest[item.channel] || 
          (item[selectedMetric as keyof MetricData] as number) > 
          (channelBest[item.channel][selectedMetric as keyof MetricData] as number)) {
        channelBest[item.channel] = item;
      }
    });

    return Object.values(channelBest).sort((a, b) => 
      (b[selectedMetric as keyof MetricData] as number) - (a[selectedMetric as keyof MetricData] as number)
    );
  };

  // Get best performing channels per model
  const getBestChannelsPerModel = () => {
    const modelBest: { [key: string]: MetricData } = {};
    
    metricsData.forEach(item => {
      if (!modelBest[item.model] || 
          (item[selectedMetric as keyof MetricData] as number) > 
          (modelBest[item.model][selectedMetric as keyof MetricData] as number)) {
        modelBest[item.model] = item;
      }
    });

    return Object.values(modelBest).sort((a, b) => 
      (b[selectedMetric as keyof MetricData] as number) - (a[selectedMetric as keyof MetricData] as number)
    );
  };

  // Generate heatmap data
  const getHeatmapData = () => {
    const models = Array.from(new Set(metricsData.map(d => d.model)));
    const channels = Array.from(new Set(metricsData.map(d => d.channel)));
    
    const z: number[][] = [];
    const text: string[][] = [];

    models.forEach(model => {
      const row: number[] = [];
      const textRow: string[] = [];
      
      channels.forEach(channel => {
        const data = metricsData.find(d => d.model === model && d.channel === channel);
        const value = data ? data[selectedMetric as keyof MetricData] as number : 0;
        row.push(value);
        textRow.push(`${(value * 100).toFixed(1)}%`);
      });
      
      z.push(row);
      text.push(textRow);
    });

    return { x: channels, y: models, z, text };
  };

  const formatPercentage = (value: number) => `${(value * 100).toFixed(2)}%`;

  const getMetricColor = (value: number, metric: string) => {
    if (value >= 0.9) return 'success';
    if (value >= 0.8) return 'warning';
    if (value >= 0.7) return 'info';
    return 'error';
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Metrics Comparison & Ranking
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ mb: 3 }}>
        Compare model performance across different color channels and identify optimal combinations
      </Typography>

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Metric</InputLabel>
                <Select
                  value={selectedMetric}
                  label="Metric"
                  onChange={(e) => setSelectedMetric(e.target.value)}
                >
                  <MenuItem value="accuracy">Accuracy</MenuItem>
                  <MenuItem value="precision">Precision</MenuItem>
                  <MenuItem value="recall">Recall</MenuItem>
                  <MenuItem value="f1Score">F1 Score</MenuItem>
                  <MenuItem value="specificity">Specificity</MenuItem>
                  <MenuItem value="auc">AUC</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid xs={12} sm={8}>
              <Alert severity="info">
                Showing results for {metricsData.length} model-channel combinations. 
                Select different metrics to see how rankings change.
              </Alert>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
        <Tab label="Overall Rankings" />
        <Tab label="Best Models per Channel" />
        <Tab label="Best Channels per Model" />
        <Tab label="Performance Overview" />
      </Tabs>

      {/* Overall Rankings */}
      {tabValue === 0 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Top Rankings by {selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1)}
            </Typography>
            
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Rank</TableCell>
                    <TableCell>Model</TableCell>
                    <TableCell>Channel</TableCell>
                    <TableCell align="right">Score</TableCell>
                    <TableCell align="center">Performance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {getRankingData().slice(0, 20).map((item) => (
                    <TableRow key={`${item.model}-${item.channel}`}>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          {item.rank <= 3 && <TrophyIcon color={item.rank === 1 ? 'warning' : 'action'} />}
                          #{item.rank}
                        </Box>
                      </TableCell>
                      <TableCell>{item.model}</TableCell>
                      <TableCell>
                        <Chip label={item.channel} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell align="right">
                        <strong>{formatPercentage(item.value)}</strong>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={formatPercentage(item.value)}
                          size="small"
                          color={getMetricColor(item.value, selectedMetric) as any}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Best Models per Channel */}
      {tabValue === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Best Performing Model for Each Channel
            </Typography>
            
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Channel</TableCell>
                    <TableCell>Best Model</TableCell>
                    <TableCell align="right">Score</TableCell>
                    <TableCell align="center">Performance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {getBestModelsPerChannel().map((item) => (
                    <TableRow key={item.channel}>
                      <TableCell>
                        <Chip label={item.channel} variant="filled" />
                      </TableCell>
                      <TableCell>{item.model}</TableCell>
                      <TableCell align="right">
                        <strong>{formatPercentage(item[selectedMetric as keyof MetricData] as number)}</strong>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={formatPercentage(item[selectedMetric as keyof MetricData] as number)}
                          size="small"
                          color={getMetricColor(item[selectedMetric as keyof MetricData] as number, selectedMetric) as any}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Best Channels per Model */}
      {tabValue === 2 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Best Performing Channel for Each Model
            </Typography>
            
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Model</TableCell>
                    <TableCell>Best Channel</TableCell>
                    <TableCell align="right">Score</TableCell>
                    <TableCell align="center">Performance</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {getBestChannelsPerModel().map((item) => (
                    <TableRow key={item.model}>
                      <TableCell>{item.model}</TableCell>
                      <TableCell>
                        <Chip label={item.channel} variant="filled" />
                      </TableCell>
                      <TableCell align="right">
                        <strong>{formatPercentage(item[selectedMetric as keyof MetricData] as number)}</strong>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={formatPercentage(item[selectedMetric as keyof MetricData] as number)}
                          size="small"
                          color={getMetricColor(item[selectedMetric as keyof MetricData] as number, selectedMetric) as any}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Performance Overview */}
      {tabValue === 3 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Performance Overview: Top Model-Channel Combinations
            </Typography>
            
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Rank</TableCell>
                    <TableCell>Model</TableCell>
                    <TableCell>Channel</TableCell>
                    <TableCell align="right">Score</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {getRankingData().slice(0, 10).map((item) => (
                    <TableRow key={`${item.model}-${item.channel}`}>
                      <TableCell>#{item.rank}</TableCell>
                      <TableCell>{item.model}</TableCell>
                      <TableCell>
                        <Chip label={item.channel} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell align="right">
                        <strong>{formatPercentage(item.value)}</strong>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Summary Statistics */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Best Overall Performance
              </Typography>
              {getRankingData().length > 0 && (
                <Box>
                  <Typography variant="body1">
                    <strong>Model:</strong> {getRankingData()[0].model}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Channel:</strong> {getRankingData()[0].channel}
                  </Typography>
                  <Typography variant="body1">
                    <strong>Score:</strong> {formatPercentage(getRankingData()[0].value)}
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
        
        <Grid xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Average Performance
              </Typography>
              <Typography variant="h4" color="primary">
                {formatPercentage(
                  metricsData.reduce((sum, item) => sum + (item[selectedMetric as keyof MetricData] as number), 0) / 
                  metricsData.length
                )}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Performance Range
              </Typography>
              <Typography variant="body2">
                <strong>Min:</strong> {formatPercentage(
                  Math.min(...metricsData.map(item => item[selectedMetric as keyof MetricData] as number))
                )}
              </Typography>
              <Typography variant="body2">
                <strong>Max:</strong> {formatPercentage(
                  Math.max(...metricsData.map(item => item[selectedMetric as keyof MetricData] as number))
                )}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default MetricsComparison;
