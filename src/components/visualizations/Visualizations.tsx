import React from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';

export default function Visualizations() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Visualizations
      </Typography>
      <Card>
        <CardContent>
          <Typography>Visualizations are temporarily disabled.</Typography>
        </CardContent>
      </Card>
    </Box>
  );
}
