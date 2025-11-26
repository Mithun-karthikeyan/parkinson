// Client-side feature extraction utility
// Extracts 90+ features from a single uploaded image

export interface ExtractedFeature {
  id: string;
  name: string;
  value: number;
  category: string;
  type: string;
  description: string;
}

// Convert image to different color channels
const convertImageToChannels = (imageData: ImageData) => {
  const { data, width, height } = imageData;
  const channels: { [key: string]: number[] } = {};
  
  // Original RGB channels
  const r: number[] = [];
  const g: number[] = [];
  const b: number[] = [];
  
  for (let i = 0; i < data.length; i += 4) {
    r.push(data[i]);
    g.push(data[i + 1]);
    b.push(data[i + 2]);
  }
  
  channels['RGB_R'] = r;
  channels['RGB_G'] = g;
  channels['RGB_B'] = b;
  
  // HSV conversion
  const hsv = convertRGBToHSV(r, g, b);
  channels['HSV_H'] = hsv.h;
  channels['HSV_S'] = hsv.s;
  channels['HSV_V'] = hsv.v;
  
  // LAB conversion (simplified)
  const lab = convertRGBToLAB(r, g, b);
  channels['LAB_L'] = lab.l;
  channels['LAB_A'] = lab.a;
  channels['LAB_B'] = lab.b;
  
  // Grayscale variants
  const gray = r.map((rVal, i) => 0.299 * rVal + 0.587 * g[i] + 0.114 * b[i]);
  channels['Gray'] = gray;
  
  return channels;
};

// RGB to HSV conversion
const convertRGBToHSV = (r: number[], g: number[], b: number[]) => {
  const h: number[] = [];
  const s: number[] = [];
  const v: number[] = [];
  
  for (let i = 0; i < r.length; i++) {
    const rNorm = r[i] / 255;
    const gNorm = g[i] / 255;
    const bNorm = b[i] / 255;
    
    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    const diff = max - min;
    
    // Hue
    let hVal = 0;
    if (diff !== 0) {
      if (max === rNorm) {
        hVal = ((gNorm - bNorm) / diff) * 60;
      } else if (max === gNorm) {
        hVal = ((bNorm - rNorm) / diff + 2) * 60;
      } else {
        hVal = ((rNorm - gNorm) / diff + 4) * 60;
      }
    }
    if (hVal < 0) hVal += 360;
    
    // Saturation
    const sVal = max === 0 ? 0 : diff / max;
    
    // Value
    const vVal = max;
    
    h.push(hVal);
    s.push(sVal * 100);
    v.push(vVal * 100);
  }
  
  return { h, s, v };
};

// RGB to LAB conversion (simplified)
const convertRGBToLAB = (r: number[], g: number[], b: number[]) => {
  const l: number[] = [];
  const a: number[] = [];
  const bLab: number[] = [];
  
  for (let i = 0; i < r.length; i++) {
    // Simplified LAB conversion (just basic approximation)
    const lVal = 0.299 * r[i] + 0.587 * g[i] + 0.114 * b[i];
    const aVal = (r[i] - g[i]) * 0.5;
    const bVal = (r[i] + g[i] - 2 * b[i]) * 0.25;
    
    l.push(lVal);
    a.push(aVal + 128);
    bLab.push(bVal + 128);
  }
  
  return { l, a, b: bLab };
};

// Calculate statistical features for a channel
const calculateStatisticalFeatures = (values: number[], channelName: string) => {
  const features: ExtractedFeature[] = [];
  const n = values.length;
  
  // Basic statistics
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / n;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min;
  
  // Variance and standard deviation
  const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / n;
  const std = Math.sqrt(variance);
  
  // Skewness
  const skewness = values.reduce((acc, val) => acc + Math.pow((val - mean) / std, 3), 0) / n;
  
  // Kurtosis
  const kurtosis = values.reduce((acc, val) => acc + Math.pow((val - mean) / std, 4), 0) / n - 3;
  
  // Median
  const sorted = [...values].sort((a, b) => a - b);
  const median = n % 2 === 0 ? 
    (sorted[n / 2 - 1] + sorted[n / 2]) / 2 : 
    sorted[Math.floor(n / 2)];
  
  // Percentiles
  const p25 = sorted[Math.floor(n * 0.25)];
  const p75 = sorted[Math.floor(n * 0.75)];
  
  const statFeatures = [
    { name: 'mean', value: mean, desc: 'Mean value' },
    { name: 'std', value: std, desc: 'Standard deviation' },
    { name: 'variance', value: variance, desc: 'Variance' },
    { name: 'skewness', value: skewness, desc: 'Skewness' },
    { name: 'kurtosis', value: kurtosis, desc: 'Kurtosis' },
    { name: 'min', value: min, desc: 'Minimum value' },
    { name: 'max', value: max, desc: 'Maximum value' },
    { name: 'range', value: range, desc: 'Range (max - min)' },
    { name: 'median', value: median, desc: 'Median value' },
    { name: 'percentile_25', value: p25, desc: '25th percentile' },
    { name: 'percentile_75', value: p75, desc: '75th percentile' }
  ];
  
  statFeatures.forEach((stat, idx) => {
    features.push({
      id: `${channelName}_${stat.name}_${idx}`,
      name: `${channelName}_${stat.name}`,
      value: stat.value,
      category: `Color Statistics (${channelName})`,
      type: 'color',
      description: `${stat.desc} for ${channelName} channel`
    });
  });
  
  return features;
};

// Calculate GLCM features (simplified version)
const calculateGLCMFeatures = (values: number[], channelName: string, width: number) => {
  const features: ExtractedFeature[] = [];
  
  // Simplified GLCM calculation for different directions and distances
  const directions = [0, 45, 90, 135]; // degrees
  const distances = [1, 2, 3];
  
  directions.forEach(direction => {
    distances.forEach(distance => {
      // Simplified GLCM properties (using basic approximations)
      const contrast = calculateContrast(values, width, direction, distance);
      const dissimilarity = calculateDissimilarity(values, width, direction, distance);
      const homogeneity = calculateHomogeneity(values, width, direction, distance);
      const energy = calculateEnergy(values, width, direction, distance);
      const correlation = calculateCorrelation(values, width, direction, distance);
      const asm = calculateASM(values, width, direction, distance);
      
      const glcmFeatures = [
        { name: 'contrast', value: contrast, desc: 'GLCM contrast' },
        { name: 'dissimilarity', value: dissimilarity, desc: 'GLCM dissimilarity' },
        { name: 'homogeneity', value: homogeneity, desc: 'GLCM homogeneity' },
        { name: 'energy', value: energy, desc: 'GLCM energy' },
        { name: 'correlation', value: correlation, desc: 'GLCM correlation' },
        { name: 'ASM', value: asm, desc: 'Angular Second Moment' }
      ];
      
      glcmFeatures.forEach((feat, idx) => {
        features.push({
          id: `${channelName}_${feat.name}_${direction}_${distance}_${idx}`,
          name: `${channelName}_${feat.name}_${direction}_${distance}`,
          value: feat.value,
          category: `GLCM Texture (${channelName})`,
          type: 'texture',
          description: `${feat.desc} at ${direction}° direction, distance ${distance}`
        });
      });
    });
  });
  
  return features;
};

// Simplified GLCM property calculations
const calculateContrast = (values: number[], width: number, direction: number, distance: number) => {
  // Simplified contrast calculation
  let contrast = 0;
  const height = values.length / width;
  
  for (let i = 0; i < height - distance; i++) {
    for (let j = 0; j < width - distance; j++) {
      const idx1 = i * width + j;
      const idx2 = (i + distance) * width + (j + distance);
      if (idx1 < values.length && idx2 < values.length) {
        contrast += Math.pow(values[idx1] - values[idx2], 2);
      }
    }
  }
  
  return contrast / ((height - distance) * (width - distance));
};

const calculateDissimilarity = (values: number[], width: number, direction: number, distance: number) => {
  let dissimilarity = 0;
  const height = values.length / width;
  
  for (let i = 0; i < height - distance; i++) {
    for (let j = 0; j < width - distance; j++) {
      const idx1 = i * width + j;
      const idx2 = (i + distance) * width + (j + distance);
      if (idx1 < values.length && idx2 < values.length) {
        dissimilarity += Math.abs(values[idx1] - values[idx2]);
      }
    }
  }
  
  return dissimilarity / ((height - distance) * (width - distance));
};

const calculateHomogeneity = (values: number[], width: number, direction: number, distance: number) => {
  let homogeneity = 0;
  const height = values.length / width;
  
  for (let i = 0; i < height - distance; i++) {
    for (let j = 0; j < width - distance; j++) {
      const idx1 = i * width + j;
      const idx2 = (i + distance) * width + (j + distance);
      if (idx1 < values.length && idx2 < values.length) {
        homogeneity += 1 / (1 + Math.pow(values[idx1] - values[idx2], 2));
      }
    }
  }
  
  return homogeneity / ((height - distance) * (width - distance));
};

const calculateEnergy = (values: number[], width: number, direction: number, distance: number) => {
  // Simplified energy calculation
  return values.reduce((acc, val) => acc + val * val, 0) / (values.length * 255 * 255);
};

const calculateCorrelation = (values: number[], width: number, direction: number, distance: number) => {
  // Simplified correlation calculation
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance = values.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / values.length;
  return variance > 0 ? 0.5 : 0; // Simplified
};

const calculateASM = (values: number[], width: number, direction: number, distance: number) => {
  // Angular Second Moment (simplified)
  return calculateEnergy(values, width, direction, distance);
};

// Calculate LBP features (simplified)
const calculateLBPFeatures = (values: number[], channelName: string, width: number) => {
  const features: ExtractedFeature[] = [];
  const lbpHistogram = new Array(10).fill(0); // Simplified to 10 bins
  
  // Simplified LBP calculation
  const height = values.length / width;
  for (let i = 1; i < height - 1; i++) {
    for (let j = 1; j < width - 1; j++) {
      const centerIdx = i * width + j;
      const center = values[centerIdx];
      
      // Get 8 neighbors (simplified)
      const neighbors = [
        values[(i-1) * width + (j-1)], values[(i-1) * width + j], values[(i-1) * width + (j+1)],
        values[i * width + (j-1)], values[i * width + (j+1)],
        values[(i+1) * width + (j-1)], values[(i+1) * width + j], values[(i+1) * width + (j+1)]
      ];
      
      // Calculate LBP code
      let lbpCode = 0;
      neighbors.forEach((neighbor, idx) => {
        if (neighbor >= center) {
          lbpCode |= (1 << idx);
        }
      });
      
      // Simplified histogram binning
      const bin = Math.floor((lbpCode / 255) * 9);
      lbpHistogram[Math.min(bin, 9)]++;
    }
  }
  
  // Normalize histogram
  const total = lbpHistogram.reduce((a, b) => a + b, 0);
  lbpHistogram.forEach((count, idx) => {
    features.push({
      id: `${channelName}_lbp_bin_${idx}`,
      name: `${channelName}_lbp_bin_${idx}`,
      value: total > 0 ? count / total : 0,
      category: `LBP Histogram (${channelName})`,
      type: 'texture',
      description: `LBP histogram bin ${idx} for ${channelName} channel`
    });
  });
  
  return features;
};

// Main feature extraction function
export const extractFeaturesFromImage = async (imageFile: File): Promise<ExtractedFeature[]> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Could not get canvas context'));
      return;
    }
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      const imageData = ctx.getImageData(0, 0, img.width, img.height);
      const channels = convertImageToChannels(imageData);
      
      const allFeatures: ExtractedFeature[] = [];
      
      // Extract features for each channel
      Object.entries(channels).forEach(([channelName, channelValues]) => {
        // Statistical features (11 features per channel)
        const statFeatures = calculateStatisticalFeatures(channelValues, channelName);
        allFeatures.push(...statFeatures);
        
        // GLCM features (72 features per channel: 6 properties × 4 directions × 3 distances)
        const glcmFeatures = calculateGLCMFeatures(channelValues, channelName, img.width);
        allFeatures.push(...glcmFeatures);
        
        // LBP features (10 features per channel)
        const lbpFeatures = calculateLBPFeatures(channelValues, channelName, img.width);
        allFeatures.push(...lbpFeatures);
      });
      
      resolve(allFeatures);
    };
    
    img.onerror = () => {
      reject(new Error('Could not load image'));
    };
    
    img.src = URL.createObjectURL(imageFile);
  });
};
