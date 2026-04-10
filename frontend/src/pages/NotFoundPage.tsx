import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTheme, alpha } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function NotFoundPage() {
  const navigate = useNavigate();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  return (
    <Box
      minHeight="100vh"
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap={2}
      sx={{
        background: isDark
          ? 'radial-gradient(ellipse at 50% 30%, rgba(99,102,241,0.1) 0%, transparent 60%), #09090b'
          : 'radial-gradient(ellipse at 50% 30%, rgba(99,102,241,0.07) 0%, transparent 60%), #f4f4f5',
        px: 2,
      }}
    >
      {/* Large gradient 404 */}
      <Typography
        variant="h1"
        sx={{
          fontSize: { xs: '5rem', sm: '7rem' },
          fontWeight: 800,
          letterSpacing: '-0.05em',
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          lineHeight: 1,
          mb: 0.5,
          userSelect: 'none',
        }}
      >
        404
      </Typography>

      <Box textAlign="center" maxWidth={360}>
        <Typography variant="h5" fontWeight={700} mb={1} sx={{ letterSpacing: '-0.02em' }}>
          Page not found
        </Typography>
        <Typography variant="body2" color="text.secondary" lineHeight={1.6}>
          The page you're looking for doesn't exist or has been moved.
        </Typography>
      </Box>

      <Button
        variant="contained"
        startIcon={<ArrowBackIcon sx={{ fontSize: '16px !important' }} />}
        onClick={() => navigate('/projects')}
        sx={{
          mt: 1,
          fontWeight: 600,
          px: 3,
          py: 1,
          background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
          '&:hover': {
            background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
            boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
          },
        }}
      >
        Back to projects
      </Button>
    </Box>
  );
}
