import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  Box,
  Typography,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import { useCreateProject } from '../../hooks/useProjects';

interface Props {
  open: boolean;
  onClose: () => void;
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      component="label"
      sx={{
        fontSize: '0.78rem',
        fontWeight: 600,
        color: 'text.secondary',
        letterSpacing: '0.02em',
        mb: 0.5,
        display: 'block',
      }}
    >
      {children}
    </Typography>
  );
}

export default function CreateProjectDialog({ open, onClose }: Props) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState('');
  const { mutate: createProject, isPending } = useCreateProject();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError('Name is required');
      return;
    }
    createProject(
      { name: name.trim(), description: description.trim() || undefined },
      {
        onSuccess: () => {
          setName('');
          setDescription('');
          setNameError('');
          onClose();
        },
      }
    );
  };

  const handleClose = () => {
    setName('');
    setDescription('');
    setNameError('');
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <form onSubmit={handleSubmit}>
        <DialogTitle sx={{ pb: 1 }}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '11px',
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Box>
            New Project
          </Box>
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2.5} mt={0.5}>
            <Box>
              <FieldLabel>Project name *</FieldLabel>
              <TextField
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError('');
                }}
                error={!!nameError}
                helperText={nameError}
                placeholder="e.g. Website Redesign"
                autoFocus
                fullWidth
                size="small"
                sx={{
                  '& .MuiOutlinedInput-root': {
                    fontSize: '0.9rem',
                    fontWeight: 500,
                  },
                }}
              />
            </Box>
            <Box>
              <FieldLabel>Description</FieldLabel>
              <TextField
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this project about? (optional)"
                multiline
                rows={3}
                fullWidth
                size="small"
                sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.875rem' } }}
              />
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={handleClose}
            disabled={isPending}
            sx={{
              fontWeight: 500,
              color: 'text.secondary',
              '&:hover': { backgroundColor: alpha('#000000', isDark ? 0.06 : 0.04) },
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={isPending}
            sx={{
              fontWeight: 600,
              px: 3,
              background: isPending
                ? undefined
                : 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                boxShadow: '0 6px 20px rgba(99,102,241,0.4)',
              },
            }}
          >
            {isPending ? 'Creating…' : 'Create project'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
