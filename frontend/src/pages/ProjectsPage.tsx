import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Grid,
  Typography,
  Alert,
  Skeleton,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FolderOpenIcon from '@mui/icons-material/FolderOpen';
import { useTheme, alpha } from '@mui/material/styles';
import Navbar from '../components/common/Navbar';
import ProjectCard from '../components/projects/ProjectCard';
import CreateProjectDialog from '../components/projects/CreateProjectDialog';
import EditProjectDialog from '../components/projects/EditProjectDialog';
import { useProjects, useDeleteProject } from '../hooks/useProjects';
import { Project } from '../types';

export default function ProjectsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const { data: projects, isLoading, isError } = useProjects();
  const { mutate: deleteProject } = useDeleteProject();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleDelete = (id: string) => {
    if (window.confirm('Delete this project and all its tasks?')) {
      deleteProject(id);
    }
  };

  return (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 4, flex: 1 }}>

        {/* Page header */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="flex-end"
          mb={4}
        >
          <Box>
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{ letterSpacing: '-0.03em', mb: 0.5 }}
            >
              Projects
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {isLoading
                ? 'Loading…'
                : projects
                ? `${projects.length} project${projects.length !== 1 ? 's' : ''}`
                : ''}
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setDialogOpen(true)}
            sx={{
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              px: 2.5,
              py: 1,
              fontWeight: 600,
              '&:hover': {
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
              },
            }}
          >
            New Project
          </Button>
        </Box>

        {isError && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Failed to load projects. Please refresh the page.
          </Alert>
        )}

        {isLoading && (
          <Grid container spacing={3}>
            {[1, 2, 3].map((i) => (
              <Grid item xs={12} sm={6} md={4} key={i}>
                <Skeleton variant="rounded" height={168} sx={{ borderRadius: '16px' }} />
              </Grid>
            ))}
          </Grid>
        )}

        {!isLoading && !isError && projects?.length === 0 && (
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            py={12}
            gap={2.5}
          >
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: '24px',
                background: isDark
                  ? alpha('#6366f1', 0.1)
                  : alpha('#6366f1', 0.07),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1px solid ${alpha('#6366f1', 0.15)}`,
              }}
            >
              <FolderOpenIcon sx={{ fontSize: 36, color: '#6366f1', opacity: 0.7 }} />
            </Box>
            <Box textAlign="center">
              <Typography variant="h6" fontWeight={600} mb={0.5}>
                No projects yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Create your first project to get started.
              </Typography>
            </Box>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setDialogOpen(true)}
              sx={{
                borderColor: alpha('#6366f1', 0.4),
                color: '#6366f1',
                fontWeight: 600,
                '&:hover': {
                  borderColor: '#6366f1',
                  background: alpha('#6366f1', 0.06),
                },
              }}
            >
              Create Project
            </Button>
          </Box>
        )}

        {!isLoading && !isError && projects && projects.length > 0 && (
          <Grid container spacing={3}>
            {projects.map((project) => (
              <Grid item xs={12} sm={6} md={4} key={project.id}>
                <ProjectCard
                  project={project}
                  onDelete={handleDelete}
                  onEdit={(p) => setEditingProject(p)}
                />
              </Grid>
            ))}
          </Grid>
        )}
      </Container>

      <CreateProjectDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
      />
      <EditProjectDialog
        open={!!editingProject}
        project={editingProject}
        onClose={() => setEditingProject(null)}
      />
    </Box>
  );
}
