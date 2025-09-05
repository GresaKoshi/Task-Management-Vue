<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h1>Task Dashboard</h1>
      <button @click="showCreateModal = true" class="btn btn-primary">
        <span>+</span> New Task
      </button>
    </div>

    <div class="dashboard-stats">
      <div class="stat-card">
        <div class="stat-number">{{ tasks.length }}</div>
        <div class="stat-label">Total Tasks</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ completedTasks.length }}</div>
        <div class="stat-label">Completed</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ pendingTasks.length }}</div>
        <div class="stat-label">Pending</div>
      </div>
      <div class="stat-card">
        <div class="stat-number">{{ highPriorityTasks.length }}</div>
        <div class="stat-label">High Priority</div>
      </div>
    </div>

    <div class="tasks-section">
      <div class="section-header">
        <h2>Your Tasks</h2>
        <div class="filters">
          <select v-model="statusFilter" class="filter-select">
            <option value="">All Status</option>
            <option value="TODO">Todo</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <select v-model="priorityFilter" class="filter-select">
            <option value="">All Priorities</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
      </div>

      <div v-if="loading" class="loading">
        <p>Loading tasks...</p>
      </div>

      <div v-else-if="error" class="error-message">
        {{ error }}
      </div>

      <div v-else class="tasks-grid">
        <div
          v-for="task in filteredTasks"
          :key="task.id"
          class="task-card"
          :class="`priority-${task.priority.toLowerCase()}`"
        >
          <div class="task-header">
            <span class="task-status" :class="`status-${task.status.toLowerCase()}`">
              {{ task.status }}
            </span>
            <div class="task-actions">
              <button @click="editTask(task)" class="action-btn edit">✏️</button>
              <button @click="deleteTask(task.id)" class="action-btn delete">🗑️</button>
            </div>
          </div>
          
          <h3 class="task-title">{{ task.title }}</h3>
          <p class="task-description">{{ task.description }}</p>
          
          <div class="task-meta">
            <span class="task-priority" :class="`priority-${task.priority.toLowerCase()}`">
              {{ task.priority }}
            </span>
            <span class="task-due-date">
              Due: {{ formatDate(task.dueDate) }}
            </span>
          </div>
          
          <div class="task-footer">
            <button
              @click="toggleTaskStatus(task)"
              :class="['status-btn', task.status === 'COMPLETED' ? 'completed' : '']"
            >
              {{ 
                task.status === 'TODO' ? 'Start Task' : 
                task.status === 'IN_PROGRESS' ? 'Mark Complete' : 
                'Reset Task' 
              }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="!loading && !error && filteredTasks.length === 0" class="no-tasks">
        <p>No tasks found. Create your first task to get started!</p>
      </div>
    </div>

    <!-- Create/Edit Task Modal -->
    <div v-if="showCreateModal" class="modal-overlay" @click="showCreateModal = false">
      <div class="modal" @click.stop>
        <div class="modal-header">
          <h3>{{ editingTask ? 'Edit Task' : 'Create New Task' }}</h3>
          <button @click="showCreateModal = false" class="close-btn">&times;</button>
        </div>
        
        <form @submit.prevent="saveTask" class="modal-form">
          <div class="form-group">
            <label for="title">Task Title</label>
            <input
              type="text"
              id="title"
              v-model="taskForm.title"
              required
              class="form-input"
              placeholder="Enter task title"
            />
          </div>
          
          <div class="form-group">
            <label for="description">Description</label>
            <textarea
              id="description"
              v-model="taskForm.description"
              required
              class="form-input"
              placeholder="Enter task description"
              rows="3"
            ></textarea>
          </div>
          
          <div class="form-row">
            <div class="form-group">
              <label for="priority">Priority</label>
              <select id="priority" v-model="taskForm.priority" required class="form-input">
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
            
            <div class="form-group">
              <label for="dueDate">Due Date</label>
              <input
                type="datetime-local"
                id="dueDate"
                v-model="taskForm.dueDate"
                required
                class="form-input"
              />
            </div>
          </div>
          
          <div class="form-actions">
            <button type="button" @click="showCreateModal = false" class="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" class="btn btn-primary" :disabled="saving">
              {{ saving ? 'Saving...' : (editingTask ? 'Update Task' : 'Create Task') }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { taskAPI } from '../service/api.js'

const showCreateModal = ref(false)
const editingTask = ref(null)
const statusFilter = ref('')
const priorityFilter = ref('')
const loading = ref(false)
const saving = ref(false)
const error = ref('')

const tasks = ref([])

const taskForm = ref({
  title: '',
  description: '',
  priority: 'MEDIUM',
  dueDate: ''
})

const filteredTasks = computed(() => {
  let filtered = tasks.value
  
  if (statusFilter.value) {
    filtered = filtered.filter(task => task.status === statusFilter.value)
  }
  
  if (priorityFilter.value) {
    filtered = filtered.filter(task => task.priority === priorityFilter.value)
  }
  
  return filtered
})

const completedTasks = computed(() => tasks.value.filter(task => task.status === 'COMPLETED'))
const pendingTasks = computed(() => tasks.value.filter(task => task.status === 'TODO'))
const highPriorityTasks = computed(() => tasks.value.filter(task => task.priority === 'HIGH'))

const formatDate = (dateString) => {
  if (!dateString) return 'No due date'
  return new Date(dateString).toLocaleDateString()
}

const loadTasks = async () => {
  loading.value = true
  error.value = ''
  
  try {
    const response = await taskAPI.getTasks()
    tasks.value = response
  } catch (err) {
    if (err.response?.data?.message) {
      error.value = err.response.data.message
    } else {
      error.value = 'Failed to load tasks. Please try again.'
    }
  } finally {
    loading.value = false
  }
}

const createTask = () => {
  editingTask.value = null
  taskForm.value = {
    title: '',
    description: '',
    priority: 'MEDIUM',
    dueDate: ''
  }
  showCreateModal.value = true
}

const editTask = (task) => {
  editingTask.value = task
  taskForm.value = {
    title: task.title,
    description: task.description,
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.slice(0, 16) : '' // Format for datetime-local input
  }
  showCreateModal.value = true
}

const saveTask = async () => {
  saving.value = true
  
  try {
    if (editingTask.value) {
      console.log('Updating existing task:', editingTask.value.id)
      console.log('Update data:', taskForm.value)
      
      // Update existing task - send complete data
      const updatedTask = await taskAPI.updateTask(editingTask.value.id, {
        title: taskForm.value.title,
        description: taskForm.value.description,
        status: editingTask.value.status, // Keep existing status
        priority: taskForm.value.priority,
        dueDate: taskForm.value.dueDate
      })
      
      console.log('Task updated successfully:', updatedTask)
      
      // Update local state with the response from backend
      const index = tasks.value.findIndex(t => t.id === editingTask.value.id)
      if (index !== -1) {
        tasks.value[index] = updatedTask
      }
    } else {
      console.log('Creating new task:', taskForm.value)
      
      // Create new task
      const newTask = await taskAPI.createTask({
        ...taskForm.value,
        status: 'TODO'
      })
      
      console.log('Task created successfully:', newTask)
      tasks.value.push(newTask)
    }
    
    showCreateModal.value = false
    editingTask.value = null
    
  } catch (err) {
    console.error('Error saving task:', err)
    console.error('Error response:', err.response)
    
    if (err.response?.data?.message) {
      error.value = err.response.data.message
    } else if (err.response?.status === 400) {
      error.value = 'Invalid task data. Please check all required fields.'
    } else if (err.response?.status === 403) {
      error.value = 'Access denied. You can only manage your own tasks.'
    } else {
      error.value = 'Failed to save task. Please try again.'
    }
  } finally {
    saving.value = false
  }
}

const deleteTask = async (taskId) => {
  if (confirm('Are you sure you want to delete this task?')) {
    try {
      await taskAPI.deleteTask(taskId)
      tasks.value = tasks.value.filter(task => task.id !== taskId)
    } catch (err) {
      if (err.response?.data?.message) {
        error.value = err.response.data.message
      } else {
        error.value = 'Failed to delete task. Please try again.'
      }
    }
  }
}

const toggleTaskStatus = async (task) => {
  try {
    // Cycle through statuses: TODO -> IN_PROGRESS -> COMPLETED -> TODO
    let newStatus
    if (task.status === 'TODO') {
      newStatus = 'IN_PROGRESS'
    } else if (task.status === 'IN_PROGRESS') {
      newStatus = 'COMPLETED'
    } else {
      newStatus = 'TODO' // COMPLETED or any other status goes back to TODO
    }
    
    console.log('Updating task:', task.id, 'New status:', newStatus)
    console.log('Sending data:', {
      title: task.title,
      description: task.description,
      status: newStatus,
      priority: task.priority,
      dueDate: task.dueDate
    })
    
    // Send complete task data when updating status
    const updatedTask = await taskAPI.updateTask(task.id, {
      title: task.title,
      description: task.description,
      status: newStatus,
      priority: task.priority,
      dueDate: task.dueDate
    })
    
    console.log('Task updated successfully:', updatedTask)
    
    // Update local state
    task.status = newStatus
  } catch (err) {
    console.error('Error updating task:', err)
    console.error('Error response:', err.response)
    
    if (err.response?.data?.message) {
      error.value = err.response.data.message
    } else if (err.response?.status === 400) {
      error.value = 'Invalid task data. Please check all required fields.'
    } else if (err.response?.status === 403) {
      error.value = 'Access denied. You can only update your own tasks.'
    } else if (err.response?.status === 404) {
      error.value = 'Task not found. It may have been deleted.'
    } else {
      error.value = 'Failed to update task status. Please try again.'
    }
  }
}

onMounted(() => {
  loadTasks()
})
</script>

<style scoped>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.dashboard-header h1 {
  font-size: 2.5rem;
  font-weight: 700;
  color: #2c3e50;
  margin: 0;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.dashboard-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 3rem;
}

.stat-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.08);
}

.stat-number {
  font-size: 2.5rem;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 0.5rem;
}

.stat-label {
  color: #7f8c8d;
  font-weight: 600;
}

.tasks-section {
  background: white;
  border-radius: 12px;
  padding: 2rem;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.08);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.section-header h2 {
  font-size: 1.8rem;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.filters {
  display: flex;
  gap: 1rem;
}

.filter-select {
  padding: 0.5rem 1rem;
  border: 2px solid #e1e8ed;
  border-radius: 6px;
  font-size: 0.9rem;
  background: white;
}

.loading, .error-message, .no-tasks {
  text-align: center;
  padding: 3rem;
  color: #7f8c8d;
}

.error-message {
  color: #c53030;
  background: #fee;
  border-radius: 8px;
  border: 1px solid #fecaca;
}

.tasks-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.task-card {
  background: white;
  border: 2px solid #e1e8ed;
  border-radius: 12px;
  padding: 1.5rem;
  transition: all 0.3s ease;
  position: relative;
}

.task-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
}

.task-card.priority-high {
  border-left: 4px solid #e74c3c;
}

.task-card.priority-medium {
  border-left: 4px solid #f39c12;
}

.task-card.priority-low {
  border-left: 4px solid #27ae60;
}

.task-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.task-status {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
}

.status-todo {
  background: #fff3cd;
  color: #856404;
}

.status-in_progress {
  background: #cce5ff;
  color: #004085;
}

.status-completed {
  background: #d4edda;
  color: #155724;
}

.task-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.25rem;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.action-btn:hover {
  background-color: #f8f9fa;
}

.task-title {
  font-size: 1.2rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.task-description {
  color: #7f8c8d;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.task-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.task-priority {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.8rem;
  font-weight: 600;
  text-transform: uppercase;
}

.priority-high {
  background: #fee;
  color: #c53030;
}

.priority-medium {
  background: #fef5e7;
  color: #d69e2e;
}

.priority-low {
  background: #f0fff4;
  color: #22543d;
}

.task-due-date {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.task-footer {
  text-align: center;
}

.status-btn {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e1e8ed;
  border-radius: 8px;
  background: white;
  color: #7f8c8d;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 600;
}

.status-btn:hover {
  background: #f8f9fa;
  border-color: #667eea;
  color: #667eea;
}

.status-btn.completed {
  background: #d4edda;
  border-color: #28a745;
  color: #155724;
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 16px;
  padding: 2rem;
  width: 90%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 2rem;
}

.modal-header h3 {
  margin: 0;
  color: #2c3e50;
}

.close-btn {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #7f8c8d;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group label {
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: #2c3e50;
}

.form-input {
  padding: 0.75rem;
  border: 2px solid #e1e8ed;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #667eea;
}

.form-actions {
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 1rem;
}

.btn-secondary {
  background: #6c757d;
  color: white;
}

.btn-secondary:hover {
  background: #5a6268;
}

@media (max-width: 768px) {
  .dashboard-header {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }
  
  .section-header {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
  
  .filters {
    justify-content: center;
  }
  
  .form-row {
    grid-template-columns: 1fr;
  }
  
  .form-actions {
    flex-direction: column;
  }
}
</style>
