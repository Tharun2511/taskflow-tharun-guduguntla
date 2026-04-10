import React from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Tooltip,
  Avatar,
  Chip,
} from '@mui/material';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import LogoutIcon from '@mui/icons-material/Logout';
import { useTheme, alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useColorMode } from '../../App';

export default function Navbar() {
  const { state, dispatch } = useAuth();
  const { toggleColorMode } = useColorMode();
  const theme = useTheme();
  const navigate = useNavigate();
  const isDark = theme.palette.mode === 'dark';

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/login');
  };

  const userInitial = state.user?.name?.[0]?.toUpperCase() ?? '?';

  return (
    <AppBar position="sticky">
      <Toolbar sx={{ gap: 1, minHeight: { xs: 56, sm: 64 } }}>
        {/* Brand */}
        <Box
          display="flex"
          alignItems="center"
          gap={1}
          sx={{ flexGrow: 1, cursor: 'pointer', userSelect: 'none' }}
          onClick={() => navigate('/projects')}
        >
          {/* Logo mark */}
          <Box
            sx={{
              width: 32,
              height: 32,
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(99,102,241,0.4)',
              flexShrink: 0,
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M9 11l3 3L22 4"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"
                stroke="white"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Box>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: '1.05rem',
              background: isDark
                ? 'linear-gradient(90deg, #f4f4f5, #a1a1aa)'
                : 'linear-gradient(90deg, #09090b, #52525b)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '-0.02em',
            }}
          >
            TaskFlow
          </Typography>
        </Box>

        {state.user && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            {/* User chip — hidden on xs */}
            <Box sx={{ display: { xs: 'none', sm: 'flex' }, alignItems: 'center', mr: 0.5 }}>
              <Chip
                avatar={
                  <Avatar
                    sx={{
                      width: 22,
                      height: 22,
                      fontSize: '0.65rem',
                      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    }}
                  >
                    {userInitial}
                  </Avatar>
                }
                label={state.user.name}
                size="small"
                sx={{
                  height: 30,
                  fontSize: '0.8rem',
                  fontWeight: 500,
                  border: `1px solid ${isDark ? '#3f3f46' : '#e4e4e7'}`,
                  backgroundColor: isDark
                    ? alpha('#ffffff', 0.04)
                    : alpha('#000000', 0.03),
                  color: isDark ? '#a1a1aa' : '#71717a',
                  '& .MuiChip-avatar': { marginLeft: '4px' },
                }}
              />
            </Box>

            {/* Theme toggle */}
            <Tooltip title={`Switch to ${isDark ? 'light' : 'dark'} mode`}>
              <IconButton
                onClick={toggleColorMode}
                size="small"
                sx={{
                  width: 36,
                  height: 36,
                  color: isDark ? '#a1a1aa' : '#71717a',
                  border: `1px solid ${isDark ? '#3f3f46' : '#e4e4e7'}`,
                  borderRadius: '10px',
                  '&:hover': {
                    color: '#6366f1',
                    borderColor: '#6366f1',
                    backgroundColor: alpha('#6366f1', 0.08),
                  },
                }}
              >
                {isDark ? (
                  <LightModeIcon sx={{ fontSize: 16 }} />
                ) : (
                  <DarkModeIcon sx={{ fontSize: 16 }} />
                )}
              </IconButton>
            </Tooltip>

            {/* Logout */}
            <Tooltip title="Sign out">
              <IconButton
                onClick={handleLogout}
                size="small"
                sx={{
                  width: 36,
                  height: 36,
                  color: isDark ? '#a1a1aa' : '#71717a',
                  border: `1px solid ${isDark ? '#3f3f46' : '#e4e4e7'}`,
                  borderRadius: '10px',
                  '&:hover': {
                    color: '#ef4444',
                    borderColor: alpha('#ef4444', 0.4),
                    backgroundColor: alpha('#ef4444', 0.06),
                  },
                }}
              >
                <LogoutIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
