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
  Tabs,
  Tab,
  Button,
  Alert,
} from '@mui/material';
import Plot from 'react-plotly.js';

interface ChartData {
  id: string;
  title: string;
  type: string;
  data: any[];
  layout: any;
}

const Visualizations: React.FC = () => {
  const [tabValue, setTabValue] = useState<number>(0);
  const [selectedMetric, setSelectedMetric] = useState<string>('accuracy');
  const [chartData, setChartData] = useState<ChartData[]>([]);

  useEffect(() => {
    generateChartData();
  }, [selectedMetric]);

  const generateChartData = () => {
    const models = [
      'Logistic Regression', 'Random Forest', 'SVM', 'Naive Bayes', 'KNN',
      'Decision Tree', 'AdaBoost', 'Gradient Boosting', 'Neural Network'
    ];

    const channels = [
      'original', 'RGB_R', 'RGB_G', 'RGB_B', 'HSV_H', 'HSV_S', 'HSV_V',
      'LAB_L', 'LAB_A', 'LAB_B', 'Gray_I', 'Gray_L'
    ];

    // Model Performance Bar Chart
    const modelPerformanceData = [{
      x: models,
      y: models.map(() => 0.6 + Math.random() * 0.35),
      type: 'bar',
      marker: { color: 'rgba(55, 128, 191, 0.7)' },
      name: selectedMetric
    }];

    // Channel Performance Comparison
    const channelPerformanceData = [{
      x: channels,
      y: channels.map(() => 0.6 + Math.random() * 0.35),
      type: 'bar',
      marker: { color: 'rgba(219, 64, 82, 0.7)' },
      name: selectedMetric
    }];

    // Scatter Plot: Accuracy vs F1 Score
    const scatterData = [{
      x: Array.from({ length: 50 }, () => 0.6 + Math.random() * 0.35),
      y: Array.from({ length: 50 }, () => 0.6 + Math.random() * 0.35),
      mode: 'markers',
      type: 'scatter',
      marker: { 
        size: 8,
        color: Array.from({ length: 50 }, () => Math.random()),
        colorscale: 'Viridis',
        showscale: true
      },
      name: 'Model-Channel Combinations'
    }];

    // Box Plot for Model Performance Distribution
    const boxPlotData = models.slice(0, 6).map(model => ({
      y: Array.from({ length: 20 }, () => 0.6 + Math.random() * 0.35),
      type: 'box',
      name: model
    }));

    // Heatmap Data
    const heatmapZ = models.slice(0, 6).map(() => 
      channels.slice(0, 8).map(() => 0.6 + Math.random() * 0.35)
    );

    const heatmapData = [{
      z: heatmapZ,
      x: channels.slice(0, 8),
      y: models.slice(0, 6),
      type: 'heatmap',
      colorscale: 'Viridis',
      showscale: true
    }];

    // ROC Curves (mock data)
    const rocData = models.slice(0, 4).map((model, i) => ({
      x: Array.from({ length: 100 }, (_, j) => j / 100),
      y: Array.from({ length: 100 }, (_, j) => Math.min(1, (j / 100) + 0.1 + Math.random() * 0.1)),
      mode: 'lines',
      type: 'scatter',
      name: model,
      line: { width: 2 }
    }));

    // Feature Importance
    const featureNames = [
      'C1_mean', 'C2_std', 'contrast_0', 'homogeneity_1', 'lbp_3',
      'C3_max', 'energy_2', 'dissimilarity_0', 'gray_mean', 'correlation_1'
    ];
    
    const featureImportanceData = [{
      x: featureNames.map(() => Math.random()),
      y: featureNames,
      type: 'bar',
      orientation: 'h',
      marker: { color: 'rgba(55, 128, 191, 0.7)' }
    }];

    // Confusion Matrix
    const confusionMatrixData = [{
      z: [[85, 15], [12, 88]],
      x: ['Normal', 'Parkinson\'s'],
      y: ['Normal', 'Parkinson\'s'],
      type: 'heatmap',
      colorscale: 'Blues',
      showscale: true,
      text: [['85', '15'], ['12', '88']],
      texttemplate: '%{text}',
      textfont: { size: 16, color: 'white' }
    }];

    const charts: ChartData[] = [
      {
        id: 'model-performance',
        title: `Model Performance (${selectedMetric})`,
        type: 'bar',
        data: modelPerformanceData,
        layout: {
          title: `Model Performance Comparison - ${selectedMetric}`,
          xaxis: { title: 'Models', tickangle: -45 },
          yaxis: { title: selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1) },
          showlegend: false
        }
      },
      {
        id: 'channel-performance',
        title: `Channel Performance (${selectedMetric})`,
        type: 'bar',
        data: channelPerformanceData,
        layout: {
          title: `Channel Performance Comparison - ${selectedMetric}`,
          xaxis: { title: 'Color Channels', tickangle: -45 },
          yaxis: { title: selectedMetric.charAt(0).toUpperCase() + selectedMetric.slice(1) },
          showlegend: false
        }
      },
      {
        id: 'scatter-plot',
        title: 'Accuracy vs F1 Score',
        type: 'scatter',
        data: scatterData,
        layout: {
          title: 'Model Performance: Accuracy vs F1 Score',
          xaxis: { title: 'Accuracy' },
          yaxis: { title: 'F1 Score' },
          showlegend: false
        }
      },
      {
        id: 'box-plot',
        title: 'Performance Distribution by Model',
        type: 'box',
        data: boxPlotData,
        layout: {
          title: 'Performance Distribution Across Models',
          xaxis: { title: 'Models' },
          yaxis: { title: 'Performance Score' }
        }
      },
      {
        id: 'heatmap',
        title: 'Model-Channel Performance Heatmap',
        type: 'heatmap',
        data: heatmapData,
        layout: {
          title: 'Performance Heatmap: Models vs Channels',
          xaxis: { title: 'Color Channels' },
          yaxis: { title: 'Models' }
        }
      },
      {
        id: 'roc-curves',
        title: 'ROC Curves Comparison',
        type: 'scatter',
        data: rocData,
        layout: {
          title: 'ROC Curves for Top Models',
          xaxis: { title: 'False Positive Rate' },
          yaxis: { title: 'True Positive Rate' }
        }
      },
      {
        id: 'feature-importance',
        title: 'Top Feature Importance',
        type: 'bar',
        data: featureImportanceData,
        layout: {
          title: 'Feature Importance Ranking',
          xaxis: { title: 'Importance Score' },
          yaxis: { title: 'Features' },
          showlegend: false
        }
      },
      {
        id: 'confusion-matrix',
        title: 'Confusion Matrix',
        type: 'heatmap',
        data: confusionMatrixData,
        layout: {
          title: 'Confusion Matrix - Best Model',
          xaxis: { title: 'Predicted' },
          yaxis: { title: 'Actual' }
        }
      }
    ];

    setChartData(charts);
  };

  const renderChart = (chart: ChartData) => (
    <Card key={chart.id} sx={{ height: '100%' }}>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {chart.title}
        </Typography>
        <Plot
          data={chart.data}
          layout={{
            ...chart.layout,
            width: undefined,
            height: 350,
            autosize: true,
            margin: { t: 40, l: 60, r: 20, b: 80 }
          }}
          config={{
            responsive: true,
            displayModeBar: true,
            displaylogo: false,
            modeBarButtonsToRemove: ['pan2d', 'lasso2d', 'select2d']
          }}
          useResizeHandler
          style={{ width: '100%', height: '350px' }}
        />
      </CardContent>
    </Card>
  );

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Data Visualizations
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ mb: 3 }}>
        Comprehensive visual analysis of model performance and feature insights
      </Typography>

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Performance Metric</InputLabel>
                <Select
                  value={selectedMetric}
                  label="Performance Metric"
                  onChange={(e) => setSelectedMetric(e.target.value)}
                >
                  <MenuItem value="accuracy">Accuracy</MenuItem>
                  <MenuItem value="precision">Precision</MenuItem>
                  <MenuItem value="recall">Recall</MenuItem>
                  <MenuItem value="f1Score">F1 Score</MenuItem>
                  <MenuItem value="auc">AUC</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={8}>
              <Alert severity="info">
                Visualizations update automatically based on the selected metric. 
                All charts are interactive - you can zoom, pan, and hover for details.
              </Alert>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
        <Tab label="Performance Analysis" />
        <Tab label="Model Comparison" />
        <Tab label="Feature Analysis" />
        <Tab label="Classification Metrics" />
      </Tabs>

      {/* Performance Analysis */}
      {tabValue === 0 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            {renderChart(chartData.find(c => c.id === 'model-performance') || chartData[0])}
          </Grid>
          <Grid item xs={12} md={6}>
            {renderChart(chartData.find(c => c.id === 'channel-performance') || chartData[1])}
          </Grid>
          <Grid item xs={12}>
            {renderChart(chartData.find(c => c.id === 'heatmap') || chartData[4])}
          </Grid>
        </Grid>
      )}

      {/* Model Comparison */}
      {tabValue === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            {renderChart(chartData.find(c => c.id === 'scatter-plot') || chartData[2])}
          </Grid>
          <Grid item xs={12} md={6}>
            {renderChart(chartData.find(c => c.id === 'box-plot') || chartData[3])}
          </Grid>
          <Grid item xs={12}>
            {renderChart(chartData.find(c => c.id === 'roc-curves') || chartData[5])}
          </Grid>
        </Grid>
      )}

      {/* Feature Analysis */}
      {tabValue === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            {renderChart(chartData.find(c => c.id === 'feature-importance') || chartData[6])}
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Feature Categories Distribution
                </Typography>
                <Plot
                  data={[{
                    values: [12, 72, 10, 4],
                    labels: ['Color Statistics', 'GLCM Texture', 'LBP Features', 'Grayscale Stats'],
                    type: 'pie',
                    marker: {
                      colors: ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4']
                    }
                  }]}
                  layout={{
                    title: 'Feature Distribution by Category',
                    height: 350,
                    showlegend: true
                  }}
                  config={{ responsive: true }}
                  useResizeHandler
                  style={{ width: '100%', height: '350px' }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Classification Metrics */}
      {tabValue === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            {renderChart(chartData.find(c => c.id === 'confusion-matrix') || chartData[7])}
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Precision-Recall Curve
                </Typography>
                <Plot
                  data={[{
                    x: Array.from({ length: 100 }, (_, i) => i / 100),
                    y: Array.from({ length: 100 }, (_, i) => Math.max(0, 1 - i/100 + Math.random() * 0.1)),
                    mode: 'lines',
                    type: 'scatter',
                    name: 'Best Model',
                    line: { width: 3, color: '#FF6B6B' }
                  }]}
                  layout={{
                    title: 'Precision-Recall Curve',
                    xaxis: { title: 'Recall' },
                    yaxis: { title: 'Precision' },
                    height: 350,
                    showlegend: false
                  }}
                  config={{ responsive: true }}
                  useResizeHandler
                  style={{ width: '100%', height: '350px' }}
                />
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Model Performance Metrics Summary
                </Typography>
                <Plot
                  data={[
                    {
                      x: ['Accuracy', 'Precision', 'Recall', 'F1 Score', 'Specificity', 'AUC'],
                      y: [0.87, 0.84, 0.89, 0.86, 0.85, 0.91],
                      type: 'bar',
                      name: 'Best Model',
                      marker: { color: 'rgba(55, 128, 191, 0.7)' }
                    },
                    {
                      x: ['Accuracy', 'Precision', 'Recall', 'F1 Score', 'Specificity', 'AUC'],
                      y: [0.75, 0.73, 0.78, 0.75, 0.72, 0.79],
                      type: 'bar',
                      name: 'Average',
                      marker: { color: 'rgba(219, 64, 82, 0.7)' }
                    }
                  ]}
                  layout={{
                    title: 'Performance Metrics Comparison: Best vs Average',
                    xaxis: { title: 'Metrics' },
                    yaxis: { title: 'Score', range: [0, 1] },
                    height: 350,
                    barmode: 'group'
                  }}
                  config={{ responsive: true }}
                  useResizeHandler
                  style={{ width: '100%', height: '350px' }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Summary Statistics */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Visualization Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={3}>
                  <Typography variant="body2">
                    <strong>Total Visualizations:</strong> {chartData.length}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Typography variant="body2">
                    <strong>Chart Types:</strong> {new Set(chartData.map(c => c.type)).size}
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Typography variant="body2">
                    <strong>Interactive Features:</strong> Zoom, Pan, Hover
                  </Typography>
                </Grid>
                <Grid item xs={12} sm={3}>
                  <Typography variant="body2">
                    <strong>Export Options:</strong> PNG, SVG, PDF
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Visualizations;
