/**
 * api.ts – High-level API call wrappers used by context and hooks.
 */
import api from './axios';
import type { Task, User, ApiResponse, PaginationMeta, TaskStatus } from './types';

/* ─── Auth ───────────────────────────────────────────────────────────────── */
export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    api.post<ApiResponse<{ user: User }>>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<ApiResponse<{ user: User }>>('/auth/login', data),

  logout: () => api.post<ApiResponse>('/auth/logout'),

  me: () => api.get<ApiResponse<{ user: User }>>('/auth/me'),
};

/* ─── Tasks ──────────────────────────────────────────────────────────────── */
export interface GetTasksParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export interface TasksResponse {
  data: Task[];
  meta: PaginationMeta;
}

export const tasksApi = {
  getAll: (params: GetTasksParams) =>
    api.get<TasksResponse>('/tasks', { params }),

  create: (data: { title: string; description?: string; status?: TaskStatus }) =>
    api.post<ApiResponse<{ task: Task }>>('/tasks', data),

  update: (id: string, data: { title?: string; description?: string; status?: TaskStatus }) =>
    api.put<ApiResponse<{ task: Task }>>(`/tasks/${id}`, data),

  delete: (id: string) => api.delete<ApiResponse>(`/tasks/${id}`),
};
