import React from 'react';
import {
  Box,
  FormControl,
  Select,
  MenuItem,
  Button,
  SelectChangeEvent,
  Typography,
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';
import CloseIcon from '@mui/icons-material/Close';
import { useTheme, alpha } from '@mui/material/styles';
import { TaskStatus, User } from '../../types';

interface Filters {
  status?: TaskStatus | '';
  assignee?: string;
}

interface Props {
  filters: Filters;
  members: User[];
  onChange: (filters: Filters) => void;
}

const selectSx = (isDark: boolean) => ({
  fontSize: '0.8rem',
  fontWeight: 500,
  height: 34,
  minWidth: 120,
  borderRadius: '10px',
  backgroundColor: isDark ? alpha('#ffffff', 0.04) : alpha('#000000', 0.03),
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: isDark ? '#3f3f46' : '#e4e4e7',
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: isDark ? '#52525b' : '#c4c4c7',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: '#6366f1',
    borderWidth: 2,
  },
  '& .MuiSelect-select': { py: '6px', px: '12px' },
});

export default function TaskFilters({ filters, members, onChange }: Props) {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';

  const handleStatus = (e: SelectChangeEvent) => {
    onChange({ ...filters, status: e.target.value as TaskStatus | '' });
  };

  const handleAssignee = (e: SelectChangeEvent) => {
    onChange({ ...filters, assignee: e.target.value });
  };

  const hasFilters = filters.status || filters.assignee;

  return (
    <Box display="flex" gap={1.5} flexWrap="wrap" alignItems="center">
      <Box
        display="flex"
        alignItems="center"
        gap={0.75}
        sx={{ color: 'text.disabled' }}
      >
        <TuneIcon sx={{ fontSize: 16 }} />
        <Typography
          variant="caption"
          fontWeight={600}
          sx={{ fontSize: '0.72rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}
        >
          Filter
        </Typography>
      </Box>

      <Select
        value={filters.status ?? ''}
        onChange={handleStatus}
        displayEmpty
        size="small"
        sx={selectSx(isDark)}
        renderValue={(v) => (!v ? 'All statuses' : v === 'todo' ? 'To Do' : v === 'in_progress' ? 'In Progress' : 'Done')}
      >
        <MenuItem value="" sx={{ fontSize: '0.83rem' }}>All statuses</MenuItem>
        <MenuItem value="todo" sx={{ fontSize: '0.83rem' }}>To Do</MenuItem>
        <MenuItem value="in_progress" sx={{ fontSize: '0.83rem' }}>In Progress</MenuItem>
        <MenuItem value="done" sx={{ fontSize: '0.83rem' }}>Done</MenuItem>
      </Select>

      <Select
        value={filters.assignee ?? ''}
        onChange={handleAssignee}
        displayEmpty
        size="small"
        sx={{ ...selectSx(isDark), minWidth: 140 }}
        renderValue={(v) => {
          if (!v) return 'All members';
          const m = members.find((x) => x.id === v);
          return m ? m.name : 'All members';
        }}
      >
        <MenuItem value="" sx={{ fontSize: '0.83rem' }}>All members</MenuItem>
        {members.map((m) => (
          <MenuItem key={m.id} value={m.id} sx={{ fontSize: '0.83rem' }}>
            {m.name}
          </MenuItem>
        ))}
      </Select>

      {hasFilters && (
        <Button
          size="small"
          startIcon={<CloseIcon sx={{ fontSize: '14px !important' }} />}
          onClick={() => onChange({ status: '', assignee: '' })}
          sx={{
            fontSize: '0.78rem',
            fontWeight: 600,
            height: 34,
            px: 1.5,
            color: 'text.secondary',
            border: `1px solid ${isDark ? '#3f3f46' : '#e4e4e7'}`,
            borderRadius: '10px',
            '&:hover': {
              color: '#ef4444',
              borderColor: alpha('#ef4444', 0.4),
              backgroundColor: alpha('#ef4444', 0.06),
            },
          }}
        >
          Clear
        </Button>
      )}
    </Box>
  );
}
