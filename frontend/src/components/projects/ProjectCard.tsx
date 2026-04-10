import React from 'react';
import {
  Card,
  CardActionArea,
  CardContent,
  Typography,
  Box,
  IconButton,
  Tooltip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { useTheme, alpha } from '@mui/material/styles';
import { useNavigate } from 'react-router-dom';
import { Project } from '../../types';
import { useAuth } from '../../context/AuthContext';

interface Props {
  project: Project;
  onDelete: (id: string) => void;
  onEdit: (project: Project) => void;
}

// Generate a deterministic accent color from the project name
const ACCENT_GRADIENTS = [
  'linear-gradient(135deg, #6366f1, #8b5cf6)',
  'linear-gradient(135deg, #06b6d4, #6366f1)',
  'linear-gradient(135deg, #10b981, #06b6d4)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
  'linear-gradient(135deg, #8b5cf6, #ec4899)',
  'linear-gradient(135deg, #ef4444, #f59e0b)',
];

function getAccent(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return ACCENT_GRADIENTS[Math.abs(hash) % ACCENT_GRADIENTS.length];
}

export default function ProjectCard({ project, onDelete, onEdit }: Props) {
  const navigate = useNavigate();
  const { state } = useAuth();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const isOwner = state.user?.id === project.owner_id;
  const accent = getAccent(project.name);

  const formatted = new Date(project.created_at).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'hidden',
        '&:hover': {
          boxShadow: isDark
            ? '0 8px 32px rgba(0,0,0,0.5)'
            : '0 8px 32px rgba(0,0,0,0.1)',
          borderColor: isDark ? '#3f3f46' : '#c4c4c7',
          transform: 'translateY(-2px)',
        },
        '&:hover .card-arrow': {
          opacity: 1,
          transform: 'translateX(0)',
        },
      }}
    >
      {/* Accent top bar */}
      <Box sx={{ height: 4, background: accent, flexShrink: 0 }} />

      <CardActionArea
        sx={{ flexGrow: 1, alignItems: 'flex-start' }}
        onClick={() => navigate(`/projects/${project.id}`)}
      >
        <CardContent sx={{ p: 2.5, pb: '12px !important' }}>
          {/* Icon + title row */}
          <Box display="flex" alignItems="flex-start" gap={1.5} mb={1.5}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '12px',
                background: accent,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                opacity: 0.9,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Box>
            <Box flex={1} minWidth={0}>
              <Typography
                variant="h6"
                component="h2"
                fontWeight={600}
                noWrap
                sx={{ fontSize: '0.95rem', lineHeight: 1.4 }}
              >
                {project.name}
              </Typography>
              <Typography variant="caption" color="text.disabled" sx={{ fontSize: '0.72rem' }}>
                {formatted}
              </Typography>
            </Box>
            <ArrowForwardIcon
              className="card-arrow"
              sx={{
                fontSize: 16,
                color: 'text.disabled',
                opacity: 0,
                transform: 'translateX(-4px)',
                transition: 'all 0.2s ease',
                flexShrink: 0,
                mt: 0.4,
              }}
            />
          </Box>

          {project.description ? (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                fontSize: '0.82rem',
                lineHeight: 1.55,
                minHeight: '2.5rem',
              }}
            >
              {project.description}
            </Typography>
          ) : (
            <Typography
              variant="body2"
              color="text.disabled"
              fontStyle="italic"
              sx={{ fontSize: '0.82rem', minHeight: '2.5rem' }}
            >
              No description
            </Typography>
          )}
        </CardContent>
      </CardActionArea>

      {/* Footer actions */}
      {isOwner && (
        <Box
          px={2}
          pb={1.5}
          display="flex"
          justifyContent="flex-end"
          gap={0.5}
          sx={{
            borderTop: `1px solid ${isDark ? '#27272a' : '#f0f0f2'}`,
            pt: 1,
          }}
        >
          <Tooltip title="Edit project">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(project);
              }}
              sx={{
                width: 28,
                height: 28,
                color: 'text.disabled',
                '&:hover': {
                  color: '#6366f1',
                  backgroundColor: alpha('#6366f1', 0.08),
                },
              }}
            >
              <EditIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete project">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(project.id);
              }}
              sx={{
                width: 28,
                height: 28,
                color: 'text.disabled',
                '&:hover': {
                  color: '#ef4444',
                  backgroundColor: alpha('#ef4444', 0.08),
                },
              }}
            >
              <DeleteIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
        </Box>
      )}
    </Card>
  );
}
