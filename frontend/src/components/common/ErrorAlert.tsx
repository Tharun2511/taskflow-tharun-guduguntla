import React from 'react';
import { Alert, Box } from '@mui/material';

interface Props {
  message?: string;
}

export default function ErrorAlert({ message }: Props) {
  if (!message) return null;
  return (
    <Box mt={2}>
      <Alert severity="error" sx={{ fontWeight: 500 }}>
        {message}
      </Alert>
    </Box>
  );
}
