import React, { useState, useEffect } from 'react';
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
import { useUpdateProject } from '../../hooks/useProjects';
import { Project } from '../../types';

interface Props {
  open: boolean;
  project: Project | null;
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

export default function EditProjectDialog({ open, project, onClose }: Props) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [nameError, setNameError] = useState('');
  const { mutate: updateProject, isPending } = useUpdateProject(project?.id ?? '');

  useEffect(() => {
    if (project) {
      setName(project.name);
      setDescription(project.description ?? '');
      setNameError('');
    }
  }, [project]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError('Name is required');
      return;
    }
    updateProject(
      { name: name.trim(), description: description.trim() || undefined },
      { onSuccess: onClose }
    );
  };

  const handleClose = () => {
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
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                  stroke="white"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </Box>
            Edit Project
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
                placeholder="Add a description… (optional)"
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
            {isPending ? 'Saving…' : 'Save changes'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
