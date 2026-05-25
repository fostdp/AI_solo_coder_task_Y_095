import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (response.data && response.data.success === false) {
      return Promise.reject(new Error(response.data.message || '请求失败'));
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    const message = error.response?.data?.message || error.message || '网络错误';
    return Promise.reject(new Error(message));
  }
);

export const authAPI = {
  register: async (username, password) => {
    const response = await api.post('/auth/register', { username, password });
    return response.data;
  },
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  }
};

export const groupAPI = {
  create: async (name, description) => {
    const response = await api.post('/groups', { name, description });
    return response.data;
  },
  join: async (inviteCode) => {
    const response = await api.post('/groups/join', { inviteCode });
    return response.data;
  },
  getMyGroups: async () => {
    const response = await api.get('/groups/my');
    return response.data;
  },
  getGroup: async (id) => {
    const response = await api.get(`/groups/${id}`);
    return response.data;
  },
  getEmotionStats: async (groupId) => {
    const response = await api.get(`/groups/${groupId}/emotion-stats`);
    return response.data;
  }
};

export const postAPI = {
  getEmotions: async () => {
    const response = await api.get('/posts/emotions');
    return response.data;
  },
  create: async (groupId, content, emotion) => {
    const response = await api.post(`/posts/${groupId}`, { content, emotion });
    return response.data;
  },
  getPosts: async (groupId, page = 1, limit = 20) => {
    const response = await api.get(`/posts/${groupId}?page=${page}&limit=${limit}`);
    return response.data;
  },
  getStatistics: async (groupId) => {
    const response = await api.get(`/posts/${groupId}/statistics`);
    return response.data;
  }
};

export default api;
