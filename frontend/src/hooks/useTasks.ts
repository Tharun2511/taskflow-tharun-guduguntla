import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import * as tasksApi from '../api/tasksApi';
import { Task, TaskStatus } from '../types';
import { TaskFilters } from '../api/tasksApi';

export const tasksKey = (projectId: string, filters?: TaskFilters) =>
  ['tasks', projectId, filters] as const;

export function useTasks(projectId: string, filters?: TaskFilters) {
  return useQuery({
    queryKey: tasksKey(projectId, filters),
    queryFn: () => tasksApi.listTasks(projectId, filters),
    enabled: !!projectId,
  });
}

export function useCreateTask(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Parameters<typeof tasksApi.createTask>[1]) =>
      tasksApi.createTask(projectId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] });
    },
  });
}

export function useUpdateTask(projectId: string, filters?: TaskFilters) {
  const queryClient = useQueryClient();
  const key = tasksKey(projectId, filters);

  return useMutation({
    mutationFn: ({
      taskId,
      data,
    }: {
      taskId: string;
      data: Parameters<typeof tasksApi.updateTask>[1];
    }) => tasksApi.updateTask(taskId, data),

    // Optimistic update
    onMutate: async ({ taskId, data }) => {
      await queryClient.cancelQueries({ queryKey: key });
      const snapshot = queryClient.getQueryData(key);

      queryClient.setQueryData(
        key,
        (old: { tasks: Task[]; total: number; page: number; limit: number; totalPages: number } | undefined) => {
          if (!old) return old;
          return {
            ...old,
            tasks: old.tasks.map((t) =>
              t.id === taskId ? { ...t, ...data } : t
            ),
          };
        }
      );

      return { snapshot };
    },

    onError: (_err, _vars, context) => {
      if (context?.snapshot !== undefined) {
        queryClient.setQueryData(key, context.snapshot);
      }
    },

    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
    },
  });
}

export function useDeleteTask(projectId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: tasksApi.deleteTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] });
      queryClient.invalidateQueries({ queryKey: ['projects', projectId] });
    },
  });
}

export function useUpdateTaskStatus(projectId: string, filters?: TaskFilters) {
  const { mutate, ...rest } = useUpdateTask(projectId, filters);
  return {
    ...rest,
    updateStatus: (taskId: string, status: TaskStatus) =>
      mutate({ taskId, data: { status } }),
  };
}
