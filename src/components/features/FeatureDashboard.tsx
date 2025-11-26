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
  Chip,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  ExpandMore as ExpandMoreIcon,
  Visibility as ViewIcon,
  GetApp as DownloadIcon,
} from '@mui/icons-material';
import Plot from 'react-plotly.js';

interface FeatureData {
  id: string;
  name: string;
  category: string;
  type: 'color' | 'texture' | 'shape' | 'statistical';
  description: string;
  values: number[];
  mean: number;
  std: number;
  min: number;
  max: number;
}

interface FeatureCorrelation {
  feature1: string;
  feature2: string;
  correlation: number;
}

const FeatureDashboard: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedFeature, setSelectedFeature] = useState<FeatureData | null>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [tabValue, setTabValue] = useState<number>(0);
  const [features, setFeatures] = useState<FeatureData[]>([]);
  const [correlations, setCorrelations] = useState<FeatureCorrelation[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    // Generate mock feature data based on the Streamlit analysis
    const generateFeatures = () => {
      const featureCategories = [
        {
          category: 'Color Statistics',
          type: 'color' as const,
          features: ['C1_mean', 'C1_std', 'C1_min', 'C1_max', 'C2_mean', 'C2_std', 'C2_min', 'C2_max', 'C3_mean', 'C3_std', 'C3_min', 'C3_max']
        },
        {
          category: 'GLCM Texture',
          type: 'texture' as const,
          features: Array.from({ length: 72 }, (_, i) => {
            const props = ['contrast', 'dissimilarity', 'homogeneity', 'energy', 'correlation', 'ASM'];
            const propIndex = i % props.length;
            const instance = Math.floor(i / props.length);
            return `${props[propIndex]}_${instance}`;
          })
        },
        {
          category: 'LBP Features',
          type: 'texture' as const,
          features: Array.from({ length: 10 }, (_, i) => `lbp_${i}`)
        },
        {
          category: 'Grayscale Statistics',
          type: 'statistical' as const,
          features: ['gray_mean', 'gray_std', 'gray_min', 'gray_max']
        }
      ];

      const allFeatures: FeatureData[] = [];
      let featureId = 0;

      featureCategories.forEach(cat => {
        cat.features.forEach(featureName => {
          // Generate mock values for demonstration
          const values = Array.from({ length: 1000 }, () => Math.random() * 100);
          const mean = values.reduce((a, b) => a + b, 0) / values.length;
          const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
          const std = Math.sqrt(variance);
          const min = Math.min(...values);
          const max = Math.max(...values);

          allFeatures.push({
            id: `feature_${featureId++}`,
            name: featureName,
            category: cat.category,
            type: cat.type,
            description: getFeatureDescription(featureName, cat.category),
            values,
            mean,
            std,
            min,
            max,
          });
        });
      });

      setFeatures(allFeatures);

      // Generate mock correlations
      const mockCorrelations: FeatureCorrelation[] = [];
      for (let i = 0; i < Math.min(50, allFeatures.length); i++) {
        for (let j = i + 1; j < Math.min(50, allFeatures.length); j++) {
          mockCorrelations.push({
            feature1: allFeatures[i].name,
            feature2: allFeatures[j].name,
            correlation: (Math.random() - 0.5) * 2, // -1 to 1
          });
        }
      }
      setCorrelations(mockCorrelations.slice(0, 100)); // Limit for performance
    };

    generateFeatures();
  }, []);

  const getFeatureDescription = (name: string, category: string): string => {
    if (name.includes('mean')) return 'Mean value of the feature across the image';
    if (name.includes('std')) return 'Standard deviation of the feature values';
    if (name.includes('min')) return 'Minimum value of the feature';
    if (name.includes('max')) return 'Maximum value of the feature';
    if (name.includes('contrast')) return 'GLCM contrast measure - intensity contrast between neighboring pixels';
    if (name.includes('dissimilarity')) return 'GLCM dissimilarity - how different neighboring pixels are';
    if (name.includes('homogeneity')) return 'GLCM homogeneity - closeness of distribution to diagonal';
    if (name.includes('energy')) return 'GLCM energy - sum of squared elements';
    if (name.includes('correlation')) return 'GLCM correlation - linear dependency of gray levels';
    if (name.includes('ASM')) return 'Angular Second Moment - energy of the image';
    if (name.includes('lbp')) return 'Local Binary Pattern histogram bin';
    return `Feature from ${category}`;
  };

  const filteredFeatures = features.filter(feature => {
    const matchesCategory = selectedCategory === 'all' || feature.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      feature.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      feature.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categories = ['all', ...Array.from(new Set(features.map(f => f.category)))];

  const viewFeatureDetails = (feature: FeatureData) => {
    setSelectedFeature(feature);
    setDialogOpen(true);
  };

  const getFeaturesByCategory = () => {
    const grouped = features.reduce((acc, feature) => {
      if (!acc[feature.category]) {
        acc[feature.category] = [];
      }
      acc[feature.category].push(feature);
      return acc;
    }, {} as { [key: string]: FeatureData[] });

    return grouped;
  };

  const getTopCorrelations = (limit: number = 20) => {
    return correlations
      .sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation))
      .slice(0, limit);
  };

  const generateCorrelationMatrix = () => {
    const topFeatures = features.slice(0, 20); // Limit for visualization
    const matrix = topFeatures.map((f1, i) => 
      topFeatures.map((f2, j) => {
        if (i === j) return 1;
        const corr = correlations.find(c => 
          (c.feature1 === f1.name && c.feature2 === f2.name) ||
          (c.feature2 === f1.name && c.feature1 === f2.name)
        );
        return corr ? corr.correlation : Math.random() * 0.3 - 0.15; // Small random correlation
      })
    );

    return {
      z: matrix,
      x: topFeatures.map(f => f.name),
      y: topFeatures.map(f => f.name),
    };
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Feature Dashboard
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ mb: 3 }}>
        Explore and analyze the 90+ extracted features from medical images
      </Typography>

      {/* Controls */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={4}>
              <FormControl fullWidth>
                <InputLabel>Category</InputLabel>
                <Select
                  value={selectedCategory}
                  label="Category"
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map(cat => (
                    <MenuItem key={cat} value={cat}>
                      {cat === 'all' ? 'All Categories' : cat}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                placeholder="Search features..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </Grid>
            
            <Grid item xs={12} sm={4}>
              <Typography variant="body2" color="text.secondary">
                {filteredFeatures.length} features found
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
        <Tab label="Feature Overview" />
        <Tab label="Feature Details" />
        <Tab label="Feature Correlations" />
        <Tab label="Statistical Summary" />
      </Tabs>

      {/* Feature Overview */}
      {tabValue === 0 && (
        <Box>
          {Object.entries(getFeaturesByCategory()).map(([category, categoryFeatures]) => (
            <Accordion key={category} defaultExpanded={category === 'Color Statistics'}>
              <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                <Typography variant="h6">
                  {category} ({categoryFeatures.length} features)
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Grid container spacing={2}>
                  {categoryFeatures.slice(0, 12).map((feature) => (
                    <Grid item xs={12} sm={6} md={4} key={feature.id}>
                      <Card variant="outlined" sx={{ height: '100%' }}>
                        <CardContent>
                          <Typography variant="subtitle2" gutterBottom>
                            {feature.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" paragraph>
                            {feature.description}
                          </Typography>
                          <Box display="flex" justifyContent="space-between" alignItems="center">
                            <Chip
                              label={feature.type}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                            <Button
                              size="small"
                              onClick={() => viewFeatureDetails(feature)}
                              startIcon={<ViewIcon />}
                            >
                              Details
                            </Button>
                          </Box>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                  {categoryFeatures.length > 12 && (
                    <Grid item xs={12}>
                      <Typography variant="body2" color="text.secondary" align="center">
                        ... and {categoryFeatures.length - 12} more features
                      </Typography>
                    </Grid>
                  )}
                </Grid>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      )}

      {/* Feature Details */}
      {tabValue === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              All Features ({filteredFeatures.length})
            </Typography>
            
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Feature Name</TableCell>
                    <TableCell>Category</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell align="right">Mean</TableCell>
                    <TableCell align="right">Std Dev</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredFeatures.map((feature) => (
                    <TableRow key={feature.id}>
                      <TableCell>{feature.name}</TableCell>
                      <TableCell>
                        <Chip label={feature.category} size="small" variant="outlined" />
                      </TableCell>
                      <TableCell>
                        <Chip label={feature.type} size="small" color="primary" />
                      </TableCell>
                      <TableCell align="right">{feature.mean.toFixed(3)}</TableCell>
                      <TableCell align="right">{feature.std.toFixed(3)}</TableCell>
                      <TableCell align="center">
                        <Button
                          size="small"
                          onClick={() => viewFeatureDetails(feature)}
                          startIcon={<ViewIcon />}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Feature Correlations */}
      {tabValue === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Top Feature Correlations
                </Typography>
                
                <TableContainer component={Paper} variant="outlined" sx={{ maxHeight: 400 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Feature 1</TableCell>
                        <TableCell>Feature 2</TableCell>
                        <TableCell align="right">Correlation</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {getTopCorrelations().map((corr, index) => (
                        <TableRow key={index}>
                          <TableCell>{corr.feature1}</TableCell>
                          <TableCell>{corr.feature2}</TableCell>
                          <TableCell align="right">
                            <Chip
                              label={corr.correlation.toFixed(3)}
                              size="small"
                              color={Math.abs(corr.correlation) > 0.7 ? 'error' : Math.abs(corr.correlation) > 0.5 ? 'warning' : 'default'}
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Correlation Matrix
                </Typography>
                
                <Plot
                  data={[
                    {
                      z: generateCorrelationMatrix().z,
                      x: generateCorrelationMatrix().x,
                      y: generateCorrelationMatrix().y,
                      type: 'heatmap',
                      colorscale: 'RdBu',
                      zmid: 0,
                    },
                  ]}
                  layout={{
                    title: 'Feature Correlation Matrix',
                    width: 400,
                    height: 400,
                    xaxis: { tickangle: -45 },
                    yaxis: { tickangle: 0 },
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Statistical Summary */}
      {tabValue === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Feature Distribution by Type
                </Typography>
                
                <Plot
                  data={[
                    {
                      values: Object.values(
                        features.reduce((acc, f) => {
                          acc[f.type] = (acc[f.type] || 0) + 1;
                          return acc;
                        }, {} as { [key: string]: number })
                      ),
                      labels: Object.keys(
                        features.reduce((acc, f) => {
                          acc[f.type] = (acc[f.type] || 0) + 1;
                          return acc;
                        }, {} as { [key: string]: number })
                      ),
                      type: 'pie',
                    },
                  ]}
                  layout={{
                    title: 'Features by Type',
                    width: 400,
                    height: 300,
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Summary Statistics
                </Typography>
                
                <Typography variant="body2" gutterBottom>
                  <strong>Total Features:</strong> {features.length}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Categories:</strong> {Array.from(new Set(features.map(f => f.category))).length}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Feature Types:</strong> {Array.from(new Set(features.map(f => f.type))).length}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Correlations Computed:</strong> {correlations.length}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>High Correlations (&gt;0.7):</strong> {correlations.filter(c => Math.abs(c.correlation) > 0.7).length}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Feature Detail Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Feature Details</DialogTitle>
        <DialogContent>
          {selectedFeature && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  {selectedFeature.name}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Category:</strong> {selectedFeature.category}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Type:</strong> {selectedFeature.type}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Description:</strong> {selectedFeature.description}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Mean:</strong> {selectedFeature.mean.toFixed(4)}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Standard Deviation:</strong> {selectedFeature.std.toFixed(4)}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Min:</strong> {selectedFeature.min.toFixed(4)}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Max:</strong> {selectedFeature.max.toFixed(4)}
                </Typography>
              </Grid>
              
              <Grid item xs={12} md={6}>
                <Plot
                  data={[
                    {
                      x: selectedFeature.values.slice(0, 100), // Sample for performance
                      type: 'histogram',
                      nbinsx: 20,
                    },
                  ]}
                  layout={{
                    title: `${selectedFeature.name} Distribution`,
                    width: 350,
                    height: 250,
                    xaxis: { title: 'Value' },
                    yaxis: { title: 'Frequency' },
                  }}
                />
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FeatureDashboard;
