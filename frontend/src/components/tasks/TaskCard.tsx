import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Select,
  MenuItem,
  SelectChangeEvent,
  IconButton,
  Tooltip,
  Avatar,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { useTheme, alpha } from '@mui/material/styles';
import { Task, TaskStatus, TaskPriority } from '../../types';

// Status config
const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; color: string; bg: (isDark: boolean) => string; border: (isDark: boolean) => string }
> = {
  todo: {
    label: 'To Do',
    color: '#a1a1aa',
    bg: (d) => alpha('#71717a', d ? 0.15 : 0.09),
    border: (d) => alpha('#71717a', d ? 0.25 : 0.15),
  },
  in_progress: {
    label: 'In Progress',
    color: '#f59e0b',
    bg: (d) => alpha('#f59e0b', d ? 0.15 : 0.09),
    border: (d) => alpha('#f59e0b', d ? 0.3 : 0.2),
  },
  done: {
    label: 'Done',
    color: '#10b981',
    bg: (d) => alpha('#10b981', d ? 0.15 : 0.09),
    border: (d) => alpha('#10b981', d ? 0.3 : 0.2),
  },
};

// Priority config
const PRIORITY_CONFIG: Record<
  TaskPriority,
  { label: string; color: string; bg: (isDark: boolean) => string; border: (isDark: boolean) => string; dot: string }
> = {
  low: {
    label: 'Low',
    color: '#10b981',
    dot: '#10b981',
    bg: (d) => alpha('#10b981', d ? 0.12 : 0.07),
    border: (d) => alpha('#10b981', d ? 0.25 : 0.18),
  },
  medium: {
    label: 'Medium',
    color: '#f59e0b',
    dot: '#f59e0b',
    bg: (d) => alpha('#f59e0b', d ? 0.12 : 0.07),
    border: (d) => alpha('#f59e0b', d ? 0.25 : 0.18),
  },
  high: {
    label: 'High',
    color: '#ef4444',
    dot: '#ef4444',
    bg: (d) => alpha('#ef4444', d ? 0.12 : 0.07),
    border: (d) => alpha('#ef4444', d ? 0.25 : 0.18),
  },
};

// Status left-border accent color
const STATUS_BORDER_COLOR: Record<TaskStatus, string> = {
  todo: '#52525b',
  in_progress: '#f59e0b',
  done: '#10b981',
};

interface Props {
  task: Task;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  isUpdating?: boolean;
}

export default function TaskCard({
  task,
  onStatusChange,
  onEdit,
  onDelete,
  isUpdating,
}: Props) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleStatusChange = (e: SelectChangeEvent) => {
    onStatusChange(task.id, e.target.value as TaskStatus);
  };

  const isOverdue =
    task.due_date &&
    task.status !== 'done' &&
    new Date(task.due_date) < new Date();

  const statusCfg = STATUS_CONFIG[task.status];
  const priorityCfg = PRIORITY_CONFIG[task.priority];

  const formattedDue = task.due_date
    ? new Date(task.due_date + 'T00:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    : null;

  return (
    <Card
      sx={{
        opacity: isUpdating ? 0.65 : 1,
        transition: 'opacity 0.15s, box-shadow 0.2s, transform 0.2s',
        borderLeft: `3px solid ${
          isOverdue ? '#ef4444' : STATUS_BORDER_COLOR[task.status]
        }`,
        '&:hover': {
          boxShadow: isDark
            ? '0 4px 20px rgba(0,0,0,0.4)'
            : '0 4px 20px rgba(0,0,0,0.08)',
          transform: 'translateY(-1px)',
        },
      }}
    >
      <CardContent sx={{ p: '16px !important' }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap={1}>
          {/* Title */}
          <Typography
            variant="body1"
            fontWeight={600}
            sx={{
              flex: 1,
              fontSize: '0.9rem',
              letterSpacing: '-0.01em',
              lineHeight: 1.45,
              textDecoration: task.status === 'done' ? 'line-through' : 'none',
              color: task.status === 'done' ? 'text.disabled' : 'text.primary',
            }}
          >
            {task.title}
          </Typography>

          {/* Action buttons */}
          <Box display="flex" gap={0.25} flexShrink={0}>
            <Tooltip title="Edit task">
              <IconButton
                size="small"
                onClick={() => onEdit(task)}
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
            <Tooltip title="Delete task">
              <IconButton
                size="small"
                onClick={() => onDelete(task.id)}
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
        </Box>

        {task.description && (
          <Typography
            variant="body2"
            color="text.secondary"
            mt={0.75}
            sx={{ fontSize: '0.82rem', lineHeight: 1.5 }}
          >
            {task.description}
          </Typography>
        )}

        {/* Meta row */}
        <Box display="flex" flexWrap="wrap" gap={1} alignItems="center" mt={1.5}>
          {/* Status selector styled as chip */}
          <Select
            value={task.status}
            onChange={handleStatusChange}
            size="small"
            disabled={isUpdating}
            sx={{
              fontSize: '0.72rem',
              fontWeight: 600,
              height: 24,
              color: statusCfg.color,
              backgroundColor: statusCfg.bg(isDark),
              border: `1px solid ${statusCfg.border(isDark)}`,
              borderRadius: '8px',
              '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
              '& .MuiSelect-icon': { color: statusCfg.color, fontSize: 16 },
              '& .MuiSelect-select': { py: '3px', px: '8px !important', pr: '24px !important' },
            }}
          >
            <MenuItem value="todo" sx={{ fontSize: '0.8rem' }}>To Do</MenuItem>
            <MenuItem value="in_progress" sx={{ fontSize: '0.8rem' }}>In Progress</MenuItem>
            <MenuItem value="done" sx={{ fontSize: '0.8rem' }}>Done</MenuItem>
          </Select>

          {/* Priority chip with dot */}
          <Chip
            size="small"
            label={
              <Box display="flex" alignItems="center" gap={0.5}>
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: priorityCfg.dot,
                    flexShrink: 0,
                  }}
                />
                {priorityCfg.label}
              </Box>
            }
            sx={{
              height: 24,
              fontSize: '0.72rem',
              fontWeight: 600,
              backgroundColor: priorityCfg.bg(isDark),
              color: priorityCfg.color,
              border: `1px solid ${priorityCfg.border(isDark)}`,
              '& .MuiChip-label': { px: '8px' },
            }}
          />

          {/* Due date */}
          {formattedDue && (
            <Chip
              icon={
                <CalendarTodayIcon
                  sx={{
                    fontSize: '11px !important',
                    color: `${isOverdue ? '#ef4444' : 'text.disabled'} !important`,
                    ml: '6px !important',
                  }}
                />
              }
              label={formattedDue}
              size="small"
              sx={{
                height: 24,
                fontSize: '0.72rem',
                fontWeight: 600,
                backgroundColor: isOverdue
                  ? alpha('#ef4444', isDark ? 0.15 : 0.08)
                  : isDark
                  ? alpha('#ffffff', 0.05)
                  : alpha('#000000', 0.04),
                color: isOverdue ? '#ef4444' : 'text.secondary',
                border: `1px solid ${
                  isOverdue
                    ? alpha('#ef4444', isDark ? 0.3 : 0.2)
                    : isDark
                    ? '#3f3f46'
                    : '#e4e4e7'
                }`,
                '& .MuiChip-label': { px: '6px', pr: '8px' },
              }}
            />
          )}

          {/* Assignee */}
          {task.assignee && (
            <Chip
              avatar={
                <Avatar
                  sx={{
                    width: '18px !important',
                    height: '18px !important',
                    fontSize: '0.6rem !important',
                    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                    ml: '4px !important',
                  }}
                >
                  {task.assignee.name[0].toUpperCase()}
                </Avatar>
              }
              label={task.assignee.name}
              size="small"
              sx={{
                height: 24,
                fontSize: '0.72rem',
                fontWeight: 500,
                backgroundColor: isDark ? alpha('#6366f1', 0.1) : alpha('#6366f1', 0.07),
                color: isDark ? '#a78bfa' : '#6366f1',
                border: `1px solid ${alpha('#6366f1', isDark ? 0.2 : 0.15)}`,
                '& .MuiChip-label': { px: '6px' },
              }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
}
