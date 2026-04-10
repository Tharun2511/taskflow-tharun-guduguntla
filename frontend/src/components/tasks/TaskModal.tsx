import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  FormControl,
  Select,
  MenuItem,
  SelectChangeEvent,
  Box,
  Typography,
} from '@mui/material';
import { useTheme, alpha } from '@mui/material/styles';
import { Task, TaskStatus, TaskPriority, User } from '../../types';

interface TaskFormData {
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee_id: string;
  due_date: string;
}

export interface TaskSubmitData {
  title?: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  assignee_id?: string | null;
  due_date?: string | null;
}

interface Props {
  open: boolean;
  task?: Task | null;
  members: User[];
  projectId: string;
  onClose: () => void;
  onSubmit: (data: TaskSubmitData) => void;
  isPending?: boolean;
}

const EMPTY: TaskFormData = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  assignee_id: '',
  due_date: '',
};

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

export default function TaskModal({
  open,
  task,
  members,
  onClose,
  onSubmit,
  isPending,
}: Props) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const [form, setForm] = useState<TaskFormData>(EMPTY);
  const [titleError, setTitleError] = useState('');
  const isEdit = !!task;

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title,
        description: task.description ?? '',
        status: task.status,
        priority: task.priority,
        assignee_id: task.assignee_id ?? '',
        due_date: task.due_date ?? '',
      });
    } else {
      setForm(EMPTY);
    }
    setTitleError('');
  }, [task, open]);

  const handleTextChange =
    (key: 'title' | 'description' | 'due_date') =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
      if (key === 'title' && titleError) setTitleError('');
    };

  const handleSelectChange =
    (key: 'status' | 'priority' | 'assignee_id') =>
    (e: SelectChangeEvent<string>) => {
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
    };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setTitleError('Title is required');
      return;
    }
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim() || null,
      status: form.status,
      priority: form.priority,
      assignee_id: form.assignee_id || null,
      due_date: form.due_date || null,
    });
  };

  const selectFieldSx = {
    fontSize: '0.875rem',
    borderRadius: '10px',
    '& .MuiOutlinedInput-notchedOutline': {
      borderColor: isDark ? '#3f3f46' : '#e4e4e7',
    },
    '&:hover .MuiOutlinedInput-notchedOutline': {
      borderColor: isDark ? '#52525b' : '#a1a1aa',
    },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: '#6366f1',
      borderWidth: 2,
    },
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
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
                {isEdit ? (
                  <path
                    d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : (
                  <>
                    <path
                      d="M12 5v14M5 12h14"
                      stroke="white"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </>
                )}
              </svg>
            </Box>
            {isEdit ? 'Edit Task' : 'Create Task'}
          </Box>
        </DialogTitle>

        <DialogContent>
          <Stack spacing={2.5} mt={0.5}>
            {/* Title */}
            <Box>
              <FieldLabel>Title *</FieldLabel>
              <TextField
                value={form.title}
                onChange={handleTextChange('title')}
                error={!!titleError}
                helperText={titleError}
                placeholder="What needs to be done?"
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

            {/* Description */}
            <Box>
              <FieldLabel>Description</FieldLabel>
              <TextField
                value={form.description}
                onChange={handleTextChange('description')}
                placeholder="Add more detail…"
                multiline
                rows={3}
                fullWidth
                size="small"
                sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.875rem' } }}
              />
            </Box>

            {/* Status + Priority */}
            <Stack direction="row" spacing={2}>
              <Box flex={1}>
                <FieldLabel>Status</FieldLabel>
                <FormControl fullWidth size="small">
                  <Select
                    value={form.status}
                    onChange={handleSelectChange('status')}
                    sx={selectFieldSx}
                  >
                    <MenuItem value="todo" sx={{ fontSize: '0.875rem' }}>To Do</MenuItem>
                    <MenuItem value="in_progress" sx={{ fontSize: '0.875rem' }}>In Progress</MenuItem>
                    <MenuItem value="done" sx={{ fontSize: '0.875rem' }}>Done</MenuItem>
                  </Select>
                </FormControl>
              </Box>
              <Box flex={1}>
                <FieldLabel>Priority</FieldLabel>
                <FormControl fullWidth size="small">
                  <Select
                    value={form.priority}
                    onChange={handleSelectChange('priority')}
                    sx={selectFieldSx}
                  >
                    <MenuItem value="low" sx={{ fontSize: '0.875rem' }}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#10b981' }} />
                        Low
                      </Box>
                    </MenuItem>
                    <MenuItem value="medium" sx={{ fontSize: '0.875rem' }}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                        Medium
                      </Box>
                    </MenuItem>
                    <MenuItem value="high" sx={{ fontSize: '0.875rem' }}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Box sx={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#ef4444' }} />
                        High
                      </Box>
                    </MenuItem>
                  </Select>
                </FormControl>
              </Box>
            </Stack>

            {/* Assignee + Due Date */}
            <Stack direction="row" spacing={2}>
              <Box flex={1}>
                <FieldLabel>Assignee</FieldLabel>
                <FormControl fullWidth size="small">
                  <Select
                    value={form.assignee_id}
                    onChange={handleSelectChange('assignee_id')}
                    displayEmpty
                    sx={selectFieldSx}
                    renderValue={(v) => {
                      if (!v) return <span style={{ color: isDark ? '#52525b' : '#a1a1aa' }}>Unassigned</span>;
                      return members.find((m) => m.id === v)?.name ?? 'Unassigned';
                    }}
                  >
                    <MenuItem value="" sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                      Unassigned
                    </MenuItem>
                    {members.map((m) => (
                      <MenuItem key={m.id} value={m.id} sx={{ fontSize: '0.875rem' }}>
                        {m.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box flex={1}>
                <FieldLabel>Due Date</FieldLabel>
                <TextField
                  type="date"
                  value={form.due_date}
                  onChange={handleTextChange('due_date')}
                  fullWidth
                  size="small"
                  InputLabelProps={{ shrink: true }}
                  sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.875rem' } }}
                />
              </Box>
            </Stack>
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={onClose}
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
            {isPending ? 'Saving…' : isEdit ? 'Save changes' : 'Create task'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
