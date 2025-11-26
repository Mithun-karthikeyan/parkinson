import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardMedia,
  Grid,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Pagination,
  TextField,
  Tabs,
  Tab,
} from '@mui/material';
import {
  Image as ImageIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { SelectChangeEvent } from '@mui/material/Select';

interface ImageData {
  id: string;
  filename: string;
  path: string;
  class: 'normal' | 'parkinson';
  channel: string;
  size?: { width: number; height: number };
}

const DatasetExplorer: React.FC = () => {
  const [selectedChannel, setSelectedChannel] = useState<string>('original');
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedImage, setSelectedImage] = useState<ImageData | null>(null);
  const [dialogOpen, setDialogOpen] = useState<boolean>(false);
  const [tabValue, setTabValue] = useState<number>(0);
  const imagesPerPage = 20;

  // Mock data for demonstration - in real implementation, this would come from API
  const [images, setImages] = useState<ImageData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Available channels
  const colorChannels = [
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

  useEffect(() => {
    // Simulate loading dataset information
    const loadDataset = async () => {
      setLoading(true);
      // In real implementation, fetch actual dataset from API
      const mockImages: ImageData[] = [];
      
      // Generate mock data
      const classes = ['normal', 'parkinson'] as const;
      for (let i = 1; i <= 200; i++) {
        for (const cls of classes) {
          for (const channel of colorChannels.slice(0, 5)) { // Limit for demo
            mockImages.push({
              id: `${channel}_${cls}_${i}`,
              filename: `image_${i}.jpg`,
              path: `/dataset/${channel}/${cls}/image_${i}.jpg`,
              class: cls,
              channel: channel,
              size: { width: 256, height: 256 }
            });
          }
        }
      }
      
      setImages(mockImages);
      setLoading(false);
    };

    loadDataset();
  }, []);

  const filteredImages = images.filter(image => {
    const matchesChannel = selectedChannel === 'all' || image.channel === selectedChannel;
    const matchesClass = selectedClass === 'all' || image.class === selectedClass;
    const matchesSearch = searchQuery === '' || 
      image.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      image.class.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesChannel && matchesClass && matchesSearch;
  });

  const totalPages = Math.ceil(filteredImages.length / imagesPerPage);
  const startIndex = (currentPage - 1) * imagesPerPage;
  const currentImages = filteredImages.slice(startIndex, startIndex + imagesPerPage);

  const handleChannelChange = (event: SelectChangeEvent) => {
    setSelectedChannel(event.target.value);
    setCurrentPage(1);
  };

  const handleClassChange = (event: SelectChangeEvent) => {
    setSelectedClass(event.target.value);
    setCurrentPage(1);
  };

  const handleImageClick = (image: ImageData) => {
    setSelectedImage(image);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedImage(null);
  };

  const getChannelDescription = (channel: string) => {
    const descriptions: { [key: string]: string } = {
      'original': 'Original RGB images',
      'RGB_R': 'Red channel from RGB color space',
      'RGB_G': 'Green channel from RGB color space',
      'RGB_B': 'Blue channel from RGB color space',
      'HSV_H': 'Hue channel from HSV color space',
      'HSV_S': 'Saturation channel from HSV color space',
      'HSV_V': 'Value channel from HSV color space',
      'LAB_L': 'Lightness channel from LAB color space',
      'LAB_A': 'A channel from LAB color space',
      'LAB_B': 'B channel from LAB color space',
      'YUV_Y': 'Luminance channel from YUV color space',
      'YUV_U': 'U chrominance channel from YUV color space',
      'YUV_V': 'V chrominance channel from YUV color space',
      'Gray_I': 'Grayscale using intensity method',
    };
    return descriptions[channel] || 'Color channel variation';
  };

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dataset Explorer
      </Typography>
      
      <Typography variant="subtitle1" gutterBottom sx={{ mb: 3 }}>
        Browse the Parkinson's dataset and explore different color channel representations
      </Typography>

      {/* Tabs for different views */}
      <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)} sx={{ mb: 3 }}>
        <Tab label="Image Gallery" />
        <Tab label="Dataset Statistics" />
      </Tabs>

      {tabValue === 0 && (
        <>
          {/* Controls */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={3}>
                  <FormControl fullWidth>
                    <InputLabel>Color Channel</InputLabel>
                    <Select
                      value={selectedChannel}
                      label="Color Channel"
                      onChange={handleChannelChange}
                    >
                      <MenuItem value="all">All Channels</MenuItem>
                      {colorChannels.map((channel) => (
                        <MenuItem key={channel} value={channel}>
                          {channel}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={3}>
                  <FormControl fullWidth>
                    <InputLabel>Class</InputLabel>
                    <Select
                      value={selectedClass}
                      label="Class"
                      onChange={handleClassChange}
                    >
                      <MenuItem value="all">All Classes</MenuItem>
                      <MenuItem value="normal">Normal</MenuItem>
                      <MenuItem value="parkinson">Parkinson's</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    placeholder="Search images..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1);
                    }}
                    InputProps={{
                      startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                    }}
                  />
                </Grid>
                
                <Grid item xs={12} sm={2}>
                  <Typography variant="body2" color="text.secondary">
                    {filteredImages.length} images found
                  </Typography>
                </Grid>
              </Grid>
              
              {selectedChannel !== 'all' && (
                <Box sx={{ mt: 2 }}>
                  <Chip 
                    label={getChannelDescription(selectedChannel)} 
                    color="primary" 
                    variant="outlined"
                  />
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Image Grid */}
          <Grid container spacing={2}>
            {currentImages.map((image) => (
              <Grid item xs={12} sm={6} md={4} lg={3} key={image.id}>
                <Card 
                  sx={{ 
                    cursor: 'pointer',
                    transition: 'transform 0.2s',
                    '&:hover': {
                      transform: 'scale(1.02)',
                    },
                  }}
                  onClick={() => handleImageClick(image)}
                >
                  <CardMedia
                    component="div"
                    sx={{
                      height: 200,
                      backgroundColor: 'grey.200',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ImageIcon sx={{ fontSize: 60, color: 'grey.400' }} />
                    <Typography variant="caption" sx={{ position: 'absolute', bottom: 8 }}>
                      {image.filename}
                    </Typography>
                  </CardMedia>
                  <CardContent>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Chip
                        label={image.class}
                        size="small"
                        color={image.class === 'parkinson' ? 'error' : 'success'}
                      />
                      <Chip
                        label={image.channel}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          {/* Pagination */}
          {totalPages > 1 && (
            <Box display="flex" justifyContent="center" sx={{ mt: 4 }}>
              <Pagination
                count={totalPages}
                page={currentPage}
                onChange={(_, page) => setCurrentPage(page)}
                color="primary"
              />
            </Box>
          )}
        </>
      )}

      {tabValue === 1 && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Dataset Statistics
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>
                  Class Distribution
                </Typography>
                <Box>
                  <Typography variant="body2">
                    Normal: {images.filter(img => img.class === 'normal').length} images
                  </Typography>
                  <Typography variant="body2">
                    Parkinson's: {images.filter(img => img.class === 'parkinson').length} images
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="subtitle1" gutterBottom>
                  Available Channels
                </Typography>
                <Box>
                  {colorChannels.map((channel) => (
                    <Chip
                      key={channel}
                      label={channel}
                      size="small"
                      sx={{ m: 0.25 }}
                      variant="outlined"
                    />
                  ))}
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {/* Image Detail Dialog */}
      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md">
        <DialogTitle>Image Details</DialogTitle>
        <DialogContent>
          {selectedImage && (
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <Box
                  sx={{
                    height: 300,
                    backgroundColor: 'grey.200',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 1,
                  }}
                >
                  <ImageIcon sx={{ fontSize: 100, color: 'grey.400' }} />
                </Box>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="h6" gutterBottom>
                  {selectedImage.filename}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Class:</strong> {selectedImage.class}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Channel:</strong> {selectedImage.channel}
                </Typography>
                <Typography variant="body2" gutterBottom>
                  <strong>Path:</strong> {selectedImage.path}
                </Typography>
                {selectedImage.size && (
                  <Typography variant="body2" gutterBottom>
                    <strong>Dimensions:</strong> {selectedImage.size.width} × {selectedImage.size.height}
                  </Typography>
                )}
                <Typography variant="body2" sx={{ mt: 2 }}>
                  <strong>Channel Description:</strong><br />
                  {getChannelDescription(selectedImage.channel)}
                </Typography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default DatasetExplorer;
