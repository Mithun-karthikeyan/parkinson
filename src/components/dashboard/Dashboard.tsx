import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Chip,
  LinearProgress,
} from '@mui/material';
import {
  Dataset as DatasetIcon,
  ModelTraining as ModelIcon,
  Analytics as AnalyticsIcon,
  Visibility as FeaturesIcon,
} from '@mui/icons-material';

const Dashboard: React.FC = () => {
  const stats = [
    {
      title: 'Dataset Images',
      value: '2,000+',
      icon: <DatasetIcon color="primary" sx={{ fontSize: 40 }} />,
      description: 'Original Parkinson\'s dataset images',
    },
    {
      title: 'Color Channels',
      value: '26',
      icon: <DatasetIcon color="secondary" sx={{ fontSize: 40 }} />,
      description: 'Different color channel variations',
    },
    {
      title: 'ML Models',
      value: '19',
      icon: <ModelIcon color="primary" sx={{ fontSize: 40 }} />,
      description: 'Trained classification models',
    },
    {
      title: 'Features Extracted',
      value: '90+',
      icon: <FeaturesIcon color="secondary" sx={{ fontSize: 40 }} />,
      description: 'Comprehensive feature set',
    },
  ];

  const features = [
    'Browse Original Parkinson\'s Dataset',
    'Explore 26 Color Channel Variants',
    'Run 19 Different ML Models',
    'Compare Model Performance Across Channels',
    'Visualize 90+ Extracted Features',
    'Interactive Data Exploration',
    'Comprehensive Metrics Analysis',
    'Advanced Visualizations',
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Parkinson's Disease 2D Medical Image Analysis Dashboard
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ mb: 4 }}>
        Comprehensive analysis platform for Parkinson's disease detection using 2D medical images
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        {stats.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card sx={{ height: '100%' }}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  {stat.icon}
                  <Box ml={2}>
                    <Typography variant="h4" color="primary">
                      {stat.value}
                    </Typography>
                    <Typography variant="h6" gutterBottom>
                      {stat.title}
                    </Typography>
                  </Box>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  {stat.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                System Features
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                This comprehensive analysis platform provides the following capabilities:
              </Typography>
              <Box>
                {features.map((feature, index) => (
                  <Chip
                    key={index}
                    label={feature}
                    variant="outlined"
                    sx={{ m: 0.5 }}
                    color={index % 2 === 0 ? 'primary' : 'secondary'}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Grid>
        
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Analysis Progress
              </Typography>
              <Box sx={{ mt: 2 }}>
                <Typography variant="body2" gutterBottom>
                  Dataset Processing: 100%
                </Typography>
                <LinearProgress variant="determinate" value={100} sx={{ mb: 2 }} />
                
                <Typography variant="body2" gutterBottom>
                  Model Training: 100%
                </Typography>
                <LinearProgress variant="determinate" value={100} sx={{ mb: 2 }} />
                
                <Typography variant="body2" gutterBottom>
                  Feature Extraction: 100%
                </Typography>
                <LinearProgress variant="determinate" value={100} sx={{ mb: 2 }} />
                
                <Typography variant="body2" gutterBottom>
                  Results Analysis: Ready
                </Typography>
                <LinearProgress variant="determinate" value={100} color="success" />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Getting Started
            </Typography>
            <Typography variant="body1" paragraph>
              Welcome to the Parkinson's Disease 2D Medical Image Analysis platform. Use the navigation menu to explore different sections:
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
                <Box>
                  <Typography variant="subtitle1" color="primary" gutterBottom>
                    1. Dataset Explorer
                  </Typography>
                  <Typography variant="body2">
                    Browse the original Parkinson's dataset and all 26 color channel variants. View images and their properties.
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Box>
                  <Typography variant="subtitle1" color="primary" gutterBottom>
                    2. Model Execution
                  </Typography>
                  <Typography variant="body2">
                    Run any of the 19 trained models against your dataset. Monitor progress and collect results.
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Box>
                  <Typography variant="subtitle1" color="primary" gutterBottom>
                    3. Metrics Comparison
                  </Typography>
                  <Typography variant="body2">
                    Compare performance across all models and channels. Identify the best combinations for your needs.
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default Dashboard;
