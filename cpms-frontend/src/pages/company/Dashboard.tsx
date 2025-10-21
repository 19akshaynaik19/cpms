import React from 'react';
import { Container, Typography, Box } from '@mui/material';

const CompanyDashboard: React.FC = () => {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h4" gutterBottom>
        Company Dashboard
      </Typography>
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <Typography variant="h6" color="text.secondary">
          Company dashboard features will be implemented here
        </Typography>
      </Box>
    </Container>
  );
};

export default CompanyDashboard;
