import axios from 'axios'

// Create axios instance with base configuration
const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API endpoints
export const authAPI = {
  // Register new user
  register: async (userData) => {
    const response = await api.post('/auth/register', {
      username: userData.username,
      email: userData.email,
      password: userData.password
    })
    return response.data
  },

  // Login user
  login: async (credentials) => {
    const response = await api.post('/auth/login', {
      username: credentials.username,
      password: credentials.password
    })
    return response.data
  }
}

// Task API endpoints
export const taskAPI = {
  // Get all tasks for current user
  getTasks: async () => {
    const response = await api.get('/tasks')
    return response.data
  },

  // Create new task
  createTask: async (taskData) => {
    const response = await api.post('/tasks', {
      title: taskData.title,
      description: taskData.description,
      status: taskData.status || 'TODO',
      priority: taskData.priority || 'MEDIUM',
      dueDate: taskData.dueDate
    })
    return response.data
  },

  // Update existing task
  updateTask: async (taskId, taskData) => {
    // Ensure all required fields are present
    const updateData = {
      title: taskData.title,
      description: taskData.description || '',
      status: taskData.status || 'TODO',
      priority: taskData.priority || 'MEDIUM',
      dueDate: taskData.dueDate || null
    }
    
    const response = await api.put(`/tasks/${taskId}`, updateData)
    return response.data
  },

  // Delete task
  deleteTask: async (taskId) => {
    const response = await api.delete(`/tasks/${taskId}`)
    return response.data
  }
}

export default api
