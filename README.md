# Parkinson's Disease 2D Medical Image Analysis

A comprehensive React-based user interface for analyzing 2D medical images for Parkinson's disease detection. This application integrates machine learning models, feature extraction, and advanced visualizations in a user-friendly interface.

## Features

- **Dataset Explorer**: Browse original Parkinson's dataset and 26 color channel variants
- **Model Execution**: Run 19 different machine learning models with real-time progress tracking
- **Metrics Comparison**: Compare and rank model performance across all channels
- **Feature Dashboard**: Explore 90+ extracted features with correlations and statistics
- **Advanced Visualizations**: Interactive charts, heatmaps, ROC curves, and performance analysis

## Project Structure

```
src/
├── components/
│   ├── layout/
│   │   └── MainLayout.tsx          # Main navigation layout
│   ├── dashboard/
│   │   └── Dashboard.tsx           # Overview dashboard
│   ├── dataset/
│   │   └── DatasetExplorer.tsx     # Dataset browsing interface
│   ├── models/
│   │   └── ModelExecution.tsx      # Model execution interface
│   ├── metrics/
│   │   └── MetricsComparison.tsx   # Performance comparison
│   ├── features/
│   │   └── FeatureDashboard.tsx    # Feature exploration
│   └── visualizations/
│       └── Visualizations.tsx      # Data visualizations
├── App.tsx                         # Main application component
└── index.tsx                       # Application entry point
```

## Installation

1. **Navigate to the project directory:**
   ```bash
   cd "D:\Final year project\review 1.1\parkinson-2d-analysis"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm start
   ```

The application will be available at `http://localhost:3000`

## Integration with Team UI

### Option 1: Standalone Integration
Build the application for production:
```bash
npm run build
```

The built files in the `build/` directory can be deployed to your team's web server and accessed via the configured routes.

### Option 2: Component Integration
To integrate specific components into your existing React application:

1. Copy the component files from `src/components/`
2. Install the required dependencies:
   ```bash
   npm install @mui/material @emotion/react @emotion/styled @mui/icons-material @mui/x-data-grid plotly.js-dist-min react-plotly.js react-router-dom
   ```
3. Import and use the components:
   ```typescript
   import DatasetExplorer from './components/dataset/DatasetExplorer';
   import ModelExecution from './components/models/ModelExecution';
   // ... other components
   ```

### Option 3: Iframe Integration
For the quickest integration, you can embed the application using an iframe:
```html
<iframe 
  src="http://localhost:3000" 
  width="100%" 
  height="800px" 
  frameborder="0">
</iframe>
```

## Key Technologies

- **React 18** with TypeScript
- **Material-UI (MUI)** for component library
- **React Router** for navigation
- **Plotly.js** for interactive visualizations
- **Emotion** for styling

## Machine Learning Models Supported

### Classification Models
- Logistic Regression
- Linear Discriminant Analysis
- Quadratic Discriminant Analysis
- Naive Bayes
- K-Nearest Neighbors
- Decision Tree
- Random Forest
- Support Vector Machine
- AdaBoost
- Gradient Boosting
- Bagging

### Clustering Models
- K-Means
- Hierarchical Clustering
- DBSCAN
- Gaussian Mixture Model
- Mean Shift
- BIRCH
- OPTICS
- Self-Organizing Map

## Color Channels Supported

- **Original**: RGB images
- **RGB Channels**: R, G, B
- **HSV Channels**: H, S, V
- **LAB Channels**: L, A, B
- **YUV Channels**: Y, U, V
- **XYZ Channels**: X, Y, Z
- **HLS Channels**: H, L, S
- **YCrCb Channels**: Y, Cr, Cb
- **Grayscale Variants**: Intensity, Luminance, Value, R, G, B

## Available Scripts

### `npm start`
Runs the app in development mode at [http://localhost:3000](http://localhost:3000)

### `npm test`
Launches the test runner in interactive watch mode

### `npm run build`
Builds the app for production to the `build` folder with optimized performance

### `npm run eject`
**Note: this is a one-way operation. Once you `eject`, you can't go back!**
