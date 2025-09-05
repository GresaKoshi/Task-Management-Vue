<template>
  <div class="home">
    <div class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">Welcome to Task Manager</h1>
        <p class="hero-subtitle">
          Organize your tasks, boost your productivity, and achieve your goals with our intuitive task management system.
        </p>
        <div class="hero-actions">
          <router-link to="/register" class="btn btn-primary">Get Started</router-link>
          <router-link to="/login" class="btn btn-secondary">Sign In</router-link>
        </div>
      </div>
      <div class="hero-image">
        <div class="task-cards">
          <div class="task-card" v-for="i in 3" :key="i" :style="{ transform: `rotate(${(i-1)*5}deg)` }">
            <div class="task-header">
              <span class="task-status" :class="`status-${i}`"></span>
              <span class="task-priority" :class="`priority-${i}`"></span>
            </div>
            <h3 class="task-title">Sample Task {{ i }}</h3>
            <p class="task-description">This is a sample task description</p>
            <div class="task-footer">
              <span class="task-date">Due: {{ new Date(Date.now() + i * 24 * 60 * 60 * 1000).toLocaleDateString() }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="features-section">
      <h2 class="section-title">Why Choose Task Manager?</h2>
      <div class="features-grid">
        <div class="feature-card">
          <div class="feature-icon">📋</div>
          <h3>Easy Task Creation</h3>
          <p>Create and organize tasks with just a few clicks. Set priorities, due dates, and descriptions.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🎯</div>
          <h3>Priority Management</h3>
          <p>Organize tasks by priority levels to focus on what matters most.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">📊</div>
          <h3>Progress Tracking</h3>
          <p>Monitor your progress with visual indicators and status updates.</p>
        </div>
        <div class="feature-card">
          <div class="feature-icon">🔒</div>
          <h3>Secure & Private</h3>
          <p>Your tasks are private and secure with user authentication.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// No additional logic needed for this component
</script>

<style scoped>
.home {
  max-width: 1200px;
  margin: 0 auto;
}

.hero-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4rem;
  align-items: center;
  margin-bottom: 4rem;
  padding: 2rem 0;
}

.hero-content {
  text-align: left;
}

.hero-title {
  font-size: 3rem;
  font-weight: 700;
  color: #2c3e50;
  margin-bottom: 1rem;
  line-height: 1.2;
}

.hero-subtitle {
  font-size: 1.2rem;
  color: #7f8c8d;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.hero-actions {
  display: flex;
  gap: 1rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s ease;
  display: inline-block;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-secondary {
  background: transparent;
  color: #667eea;
  border: 2px solid #667eea;
}

.btn-secondary:hover {
  background: #667eea;
  color: white;
  transform: translateY(-2px);
}

.hero-image {
  display: flex;
  justify-content: center;
  align-items: center;
}

.task-cards {
  position: relative;
  width: 300px;
  height: 400px;
}

.task-card {
  position: absolute;
  width: 250px;
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
  transition: transform 0.3s ease;
}

.task-card:hover {
  transform: scale(1.05) rotate(0deg) !important;
  z-index: 10;
}

.task-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.task-status {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.status-1 { background: #e74c3c; }
.status-2 { background: #f39c12; }
.status-3 { background: #27ae60; }

.task-priority {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.priority-1 { background: #e74c3c; }
.priority-2 { background: #f39c12; }
.priority-3 { background: #27ae60; }

.task-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 0.5rem;
}

.task-description {
  color: #7f8c8d;
  font-size: 0.9rem;
  margin-bottom: 1rem;
}

.task-footer {
  font-size: 0.8rem;
  color: #95a5a6;
}

.features-section {
  text-align: center;
  padding: 4rem 0;
}

.section-title {
  font-size: 2.5rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 3rem;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 2rem;
}

.feature-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 2px 15px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease;
}

.feature-card:hover {
  transform: translateY(-5px);
}

.feature-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.feature-card h3 {
  font-size: 1.3rem;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 1rem;
}

.feature-card p {
  color: #7f8c8d;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .hero-section {
    grid-template-columns: 1fr;
    text-align: center;
    gap: 2rem;
  }
  
  .hero-title {
    font-size: 2.5rem;
  }
  
  .hero-actions {
    justify-content: center;
  }
  
  .task-cards {
    width: 250px;
    height: 300px;
  }
  
  .task-card {
    width: 200px;
    padding: 1rem;
  }
}
</style>


