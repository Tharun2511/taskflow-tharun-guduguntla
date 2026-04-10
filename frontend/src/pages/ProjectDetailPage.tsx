import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Typography,
  Alert,
  Stack,
  Chip,
  Skeleton,
  IconButton,
  Tooltip,
  Snackbar,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AssignmentIcon from '@mui/icons-material/Assignment';
import { useTheme, alpha } from '@mui/material/styles';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/common/Navbar';
import TaskCard from '../components/tasks/TaskCard';
import TaskFilters from '../components/tasks/TaskFilters';
import TaskModal, { TaskSubmitData } from '../components/tasks/TaskModal';
import { useProject } from '../hooks/useProjects';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '../hooks/useTasks';
import { Task, TaskStatus, User } from '../types';
import { TaskFilters as ITaskFilters } from '../api/tasksApi';
import { useAuth } from '../context/AuthContext';

export default function ProjectDetailPage() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state: authState } = useAuth();
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [filters, setFilters] = useState<{ status?: TaskStatus | ''; assignee?: string }>({});
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [snackbarMsg, setSnackbarMsg] = useState<string | null>(null);

  const apiFilters: ITaskFilters = {
    status: filters.status || undefined,
    assignee: filters.assignee || undefined,
  };

  const { data: project, isLoading: projectLoading, isError: projectError } = useProject(id);
  const { data: tasksData, isLoading: tasksLoading, isError: tasksError } = useTasks(id, apiFilters);
  const { mutate: createTask, isPending: creating } = useCreateTask(id);
  const { mutate: updateTask, isPending: updating } = useUpdateTask(id, apiFilters);
  const { mutate: deleteTask } = useDeleteTask(id);

  const members: User[] = React.useMemo(() => {
    const seen = new Map<string, User>();
    if (authState.user) seen.set(authState.user.id, authState.user as User);
    tasksData?.tasks.forEach((t) => {
      if (t.assignee && !seen.has(t.assignee.id)) seen.set(t.assignee.id, t.assignee);
    });
    return Array.from(seen.values());
  }, [tasksData, authState.user]);

  const handleOpenCreate = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  const handleOpenEdit = (task: Task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  const handleModalSubmit = (data: TaskSubmitData) => {
    if (editingTask) {
      updateTask(
        { taskId: editingTask.id, data },
        { onSuccess: () => setTaskModalOpen(false) }
      );
    } else {
      createTask(data as Parameters<typeof createTask>[0], {
        onSuccess: () => setTaskModalOpen(false),
      });
    }
  };

  const handleDelete = (taskId: string) => {
    if (window.confirm('Delete this task?')) deleteTask(taskId);
  };

  const handleStatusChange = (taskId: string, status: TaskStatus) => {
    updateTask(
      { taskId, data: { status } },
      { onError: () => setSnackbarMsg('Failed to update task status. Change was reverted.') }
    );
  };

  // Task count by status for the stats strip
  const statusCounts = React.useMemo(() => {
    if (!tasksData?.tasks) return { todo: 0, in_progress: 0, done: 0 };
    return tasksData.tasks.reduce(
      (acc, t) => {
        acc[t.status] = (acc[t.status] ?? 0) + 1;
        return acc;
      },
      { todo: 0, in_progress: 0, done: 0 } as Record<TaskStatus, number>
    );
  }, [tasksData]);

  if (projectError) {
    return (
      <Box minHeight="100vh" display="flex" flexDirection="column">
        <Navbar />
        <Container maxWidth="lg" sx={{ py: 4 }}>
          <Alert severity="error">Project not found or you don't have access.</Alert>
        </Container>
      </Box>
    );
  }

  return (
    <Box minHeight="100vh" display="flex" flexDirection="column">
      <Navbar />
      <Container maxWidth="lg" sx={{ py: 4, flex: 1 }}>

        {/* Header */}
        <Box display="flex" alignItems="center" gap={1.5} mb={1}>
          <Tooltip title="Back to projects">
            <IconButton
              onClick={() => navigate('/projects')}
              size="small"
              sx={{
                width: 34,
                height: 34,
                border: `1px solid ${isDark ? '#3f3f46' : '#e4e4e7'}`,
                color: 'text.secondary',
                '&:hover': {
                  borderColor: '#6366f1',
                  color: '#6366f1',
                  backgroundColor: alpha('#6366f1', 0.06),
                },
              }}
            >
              <ArrowBackIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
          {projectLoading ? (
            <Skeleton width={220} height={36} sx={{ borderRadius: '8px' }} />
          ) : (
            <Typography
              variant="h4"
              fontWeight={800}
              sx={{ letterSpacing: '-0.03em' }}
            >
              {project?.name}
            </Typography>
          )}
        </Box>

        {project?.description && (
          <Typography
            color="text.secondary"
            mb={2}
            ml={6}
            variant="body2"
            sx={{ fontSize: '0.875rem' }}
          >
            {project.description}
          </Typography>
        )}

        {/* Status stats strip */}
        {!tasksLoading && tasksData && tasksData.tasks.length > 0 && (
          <Box
            display="flex"
            gap={1.5}
            mb={3}
            ml={6}
            flexWrap="wrap"
          >
            <Chip
              label={`${statusCounts.todo} to do`}
              size="small"
              sx={{
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: isDark ? alpha('#71717a', 0.15) : alpha('#71717a', 0.1),
                color: isDark ? '#a1a1aa' : '#71717a',
                border: `1px solid ${isDark ? alpha('#71717a', 0.2) : alpha('#71717a', 0.15)}`,
                height: 22,
              }}
            />
            <Chip
              label={`${statusCounts.in_progress} in progress`}
              size="small"
              sx={{
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: alpha('#f59e0b', isDark ? 0.15 : 0.1),
                color: isDark ? '#fcd34d' : '#d97706',
                border: `1px solid ${alpha('#f59e0b', isDark ? 0.25 : 0.2)}`,
                height: 22,
              }}
            />
            <Chip
              label={`${statusCounts.done} done`}
              size="small"
              sx={{
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: alpha('#10b981', isDark ? 0.15 : 0.1),
                color: isDark ? '#6ee7b7' : '#059669',
                border: `1px solid ${alpha('#10b981', isDark ? 0.25 : 0.2)}`,
                height: 22,
              }}
            />
          </Box>
        )}

        {/* Divider line */}
        <Box
          sx={{
            height: 1,
            background: isDark
              ? 'linear-gradient(90deg, #27272a, transparent)'
              : 'linear-gradient(90deg, #e4e4e7, transparent)',
            mb: 3,
          }}
        />

        {/* Filters + Add button */}
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
          flexWrap="wrap"
          gap={2}
          mb={3}
        >
          <TaskFilters filters={filters} members={members} onChange={setFilters} />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleOpenCreate}
            sx={{
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              fontWeight: 600,
              px: 2.5,
              '&:hover': {
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
              },
            }}
          >
            Add Task
          </Button>
        </Box>

        {/* Task list */}
        {tasksError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Failed to load tasks.
          </Alert>
        )}

        {tasksLoading && (
          <Stack spacing={1.5}>
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} variant="rounded" height={96} sx={{ borderRadius: '16px' }} />
            ))}
          </Stack>
        )}

        {!tasksLoading && !tasksError && tasksData?.tasks.length === 0 && (
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            py={10}
            gap={2.5}
          >
            <Box
              sx={{
                width: 72,
                height: 72,
                borderRadius: '22px',
                background: isDark ? alpha('#6366f1', 0.1) : alpha('#6366f1', 0.07),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: `1px solid ${alpha('#6366f1', 0.15)}`,
              }}
            >
              <AssignmentIcon sx={{ fontSize: 32, color: '#6366f1', opacity: 0.7 }} />
            </Box>
            <Box textAlign="center">
              <Typography variant="h6" fontWeight={600} mb={0.5}>
                No tasks yet
              </Typography>
              {!filters.status && !filters.assignee ? (
                <Typography variant="body2" color="text.secondary">
                  Add your first task to get started.
                </Typography>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No tasks match the active filters.
                </Typography>
              )}
            </Box>
            {!filters.status && !filters.assignee && (
              <Button
                variant="outlined"
                startIcon={<AddIcon />}
                onClick={handleOpenCreate}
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
                Add First Task
              </Button>
            )}
          </Box>
        )}

        {!tasksLoading && tasksData && tasksData.tasks.length > 0 && (
          <Stack spacing={1.5}>
            {tasksData.tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onStatusChange={handleStatusChange}
                onEdit={handleOpenEdit}
                onDelete={handleDelete}
                isUpdating={updating}
              />
            ))}
          </Stack>
        )}
      </Container>

      <TaskModal
        open={taskModalOpen}
        task={editingTask}
        members={members}
        projectId={id}
        onClose={() => setTaskModalOpen(false)}
        onSubmit={handleModalSubmit}
        isPending={creating || updating}
      />

      <Snackbar
        open={!!snackbarMsg}
        autoHideDuration={4000}
        onClose={() => setSnackbarMsg(null)}
        message={snackbarMsg}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      />
    </Box>
  );
}
