<script>
  import { onMount } from 'svelte'
  import { collection, addDoc, getDocs, updateDoc, doc, deleteDoc } from 'firebase/firestore'
  import { db } from './firebase.js'
  import mermaid from 'mermaid'

  let goals = []
  let newGoal = { title: '', description: '', status: 'not-started', category: 'frontend' }
  let streak = 0
  let showAddForm = false

  onMount(async () => {
    mermaid.initialize({ 
      startOnLoad: true,
      theme: 'dark',
      themeVariables: {
        primaryColor: '#6366f1',
        primaryTextColor: '#ffffff',
        primaryBorderColor: '#4f46e5',
        lineColor: '#6b7280',
        secondaryColor: '#1f2937',
        tertiaryColor: '#374151'
      }
    })
    await loadGoals()
    updateStreak()
  })

  async function loadGoals() {
    const querySnapshot = await getDocs(collection(db, 'goals'))
    goals = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
    renderRoadmap()
  }

  async function addGoal() {
    if (!newGoal.title.trim()) return
    const docRef = await addDoc(collection(db, 'goals'), {
      ...newGoal,
      createdAt: new Date().toISOString()
    })
    goals = [...goals, { id: docRef.id, ...newGoal }]
    newGoal = { title: '', description: '', status: 'not-started', category: 'frontend' }
    showAddForm = false
    renderRoadmap()
  }

  async function updateGoalStatus(goalId, status) {
    await updateDoc(doc(db, 'goals', goalId), { status })
    goals = goals.map(g => g.id === goalId ? { ...g, status } : g)
    updateStreak()
    renderRoadmap()
  }

  async function deleteGoal(goalId) {
    await deleteDoc(doc(db, 'goals', goalId))
    goals = goals.filter(g => g.id !== goalId)
    updateStreak()
    renderRoadmap()
  }

  function updateStreak() {
    const completed = goals.filter(g => g.status === 'completed').length
    streak = completed
  }

  function renderRoadmap() {
    if (goals.length === 0) return
    
    const mermaidCode = `flowchart TD
      Start(["🚀 Career Journey"])
      ${goals.map((goal, i) => {
        const emoji = goal.category === 'frontend' ? '🎨' : 
                     goal.category === 'backend' ? '⚙️' : 
                     goal.category === 'database' ? '🗄️' : 
                     goal.category === 'devops' ? '🔧' : '📚'
        return `G${i}["${emoji} ${goal.title}"]
        Start --> G${i}`
      }).join('\n      ')}
      
      ${goals.map((goal, i) => {
        const className = goal.status.replace('-', '_')
        return `G${i}:::${className}`
      }).join('\n      ')}
      
      classDef completed fill:#10b981,stroke:#059669,stroke-width:3px,color:#ffffff
      classDef in_progress fill:#f59e0b,stroke:#d97706,stroke-width:3px,color:#ffffff
      classDef not_started fill:#6b7280,stroke:#4b5563,stroke-width:2px,color:#ffffff`
    
    const element = document.getElementById('roadmap')
    if (element) {
      element.innerHTML = mermaidCode
      mermaid.init(undefined, element)
    }
  }

  function getStatusColor(status) {
    return status === 'completed' ? '#10b981' : 
           status === 'in-progress' ? '#f59e0b' : '#6b7280'
  }

  function getProgressPercentage() {
    if (goals.length === 0) return 0
    const completed = goals.filter(g => g.status === 'completed').length
    return Math.round((completed / goals.length) * 100)
  }
</script>

<main>
  <!-- Header -->
  <header class="header">
    <div class="header-content">
      <h1>🚀 Career Roadmap Tracker</h1>
      <p>Track your tech learning journey with visual roadmaps</p>
    </div>
  </header>

  <!-- Stats Dashboard -->
  <div class="stats-grid">
    <div class="stat-card">
      <div class="stat-icon">🎯</div>
      <div class="stat-content">
        <h3>{goals.length}</h3>
        <p>Total Goals</p>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">🔥</div>
      <div class="stat-content">
        <h3>{streak}</h3>
        <p>Completed</p>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">📈</div>
      <div class="stat-content">
        <h3>{getProgressPercentage()}%</h3>
        <p>Progress</p>
      </div>
    </div>
    <div class="stat-card">
      <div class="stat-icon">⚡</div>
      <div class="stat-content">
        <h3>{goals.filter(g => g.status === 'in-progress').length}</h3>
        <p>In Progress</p>
      </div>
    </div>
  </div>

  <!-- Progress Bar -->
  <div class="progress-container">
    <div class="progress-bar">
      <div class="progress-fill" style="width: {getProgressPercentage()}%"></div>
    </div>
    <span class="progress-text">{getProgressPercentage()}% Complete</span>
  </div>

  <!-- Action Buttons -->
  <div class="action-buttons">
    <button class="btn-primary" on:click={() => showAddForm = !showAddForm}>
      {showAddForm ? '❌ Cancel' : '➕ Add New Goal'}
    </button>
  </div>

  <!-- Add Goal Form -->
  {#if showAddForm}
    <div class="add-goal-form">
      <h3>🎯 Create New Goal</h3>
      <div class="form-grid">
        <input 
          bind:value={newGoal.title} 
          placeholder="Goal title (e.g., Learn React Hooks)" 
          class="form-input"
        />
        <select bind:value={newGoal.category} class="form-select">
          <option value="frontend">🎨 Frontend</option>
          <option value="backend">⚙️ Backend</option>
          <option value="database">🗄️ Database</option>
          <option value="devops">🔧 DevOps</option>
          <option value="other">📚 Other</option>
        </select>
      </div>
      <textarea 
        bind:value={newGoal.description} 
        placeholder="Describe your goal and what you want to achieve..."
        class="form-textarea"
      ></textarea>
      <button class="btn-success" on:click={addGoal}>🚀 Create Goal</button>
    </div>
  {/if}

  <!-- Visual Roadmap -->
  <div class="roadmap-section">
    <h2>🗺️ Your Learning Roadmap</h2>
    {#if goals.length === 0}
      <div class="empty-state">
        <div class="empty-icon">🎯</div>
        <h3>No goals yet!</h3>
        <p>Add your first learning goal to see your roadmap</p>
      </div>
    {:else}
      <div class="roadmap-container">
        <div id="roadmap"></div>
      </div>
    {/if}
  </div>

  <!-- Goals Grid -->
  <div class="goals-section">
    <h2>📋 Goal Management</h2>
    <div class="goals-grid">
      {#each goals as goal}
        <div class="goal-card" class:completed={goal.status === 'completed'}>
          <div class="goal-header">
            <div class="goal-category">
              {goal.category === 'frontend' ? '🎨' : 
               goal.category === 'backend' ? '⚙️' : 
               goal.category === 'database' ? '🗄️' : 
               goal.category === 'devops' ? '🔧' : '📚'}
              {goal.category}
            </div>
            <button class="delete-btn" on:click={() => deleteGoal(goal.id)}>🗑️</button>
          </div>
          
          <h4 class="goal-title">{goal.title}</h4>
          <p class="goal-description">{goal.description}</p>
          
          <div class="status-indicator">
            <div class="status-dot" style="background-color: {getStatusColor(goal.status)}"></div>
            <span class="status-text">
              {goal.status === 'completed' ? '✅ Completed' : 
               goal.status === 'in-progress' ? '⚡ In Progress' : '⏳ Not Started'}
            </span>
          </div>
          
          <div class="goal-actions">
            <button 
              class="status-btn" 
              class:active={goal.status === 'not-started'}
              on:click={() => updateGoalStatus(goal.id, 'not-started')}>
              ⏳ Not Started
            </button>
            <button 
              class="status-btn" 
              class:active={goal.status === 'in-progress'}
              on:click={() => updateGoalStatus(goal.id, 'in-progress')}>
              ⚡ In Progress
            </button>
            <button 
              class="status-btn" 
              class:active={goal.status === 'completed'}
              on:click={() => updateGoalStatus(goal.id, 'completed')}>
              ✅ Completed
            </button>
          </div>
        </div>
      {/each}
    </div>
  </div>
</main>

<style>
  :global(body) {
    margin: 0;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    min-height: 100vh;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  }

  main {
    max-width: 1200px;
    margin: 0 auto;
    padding: 20px;
    min-height: 100vh;
  }

  /* Header */
  .header {
    text-align: center;
    margin-bottom: 40px;
    padding: 40px 0;
  }

  .header-content h1 {
    font-size: 3rem;
    font-weight: 800;
    color: white;
    margin: 0;
    text-shadow: 0 4px 8px rgba(0,0,0,0.3);
  }

  .header-content p {
    font-size: 1.2rem;
    color: rgba(255,255,255,0.9);
    margin: 10px 0 0 0;
  }

  /* Stats Grid */
  .stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
    margin-bottom: 30px;
  }

  .stat-card {
    background: rgba(255,255,255,0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    padding: 24px;
    display: flex;
    align-items: center;
    gap: 16px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    transition: transform 0.3s ease;
  }

  .stat-card:hover {
    transform: translateY(-4px);
  }

  .stat-icon {
    font-size: 2.5rem;
    width: 60px;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    border-radius: 12px;
  }

  .stat-content h3 {
    font-size: 2rem;
    font-weight: 700;
    color: #1f2937;
    margin: 0;
  }

  .stat-content p {
    color: #6b7280;
    margin: 4px 0 0 0;
    font-weight: 500;
  }

  /* Progress Bar */
  .progress-container {
    background: rgba(255,255,255,0.95);
    border-radius: 16px;
    padding: 24px;
    margin-bottom: 30px;
    backdrop-filter: blur(10px);
  }

  .progress-bar {
    width: 100%;
    height: 12px;
    background: #e5e7eb;
    border-radius: 6px;
    overflow: hidden;
    margin-bottom: 12px;
  }

  .progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #10b981, #059669);
    border-radius: 6px;
    transition: width 0.5s ease;
  }

  .progress-text {
    font-weight: 600;
    color: #374151;
    font-size: 1.1rem;
  }

  /* Action Buttons */
  .action-buttons {
    display: flex;
    justify-content: center;
    margin-bottom: 30px;
  }

  .btn-primary {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: white;
    border: none;
    padding: 16px 32px;
    border-radius: 12px;
    font-size: 1.1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    box-shadow: 0 4px 16px rgba(99, 102, 241, 0.3);
  }

  .btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(99, 102, 241, 0.4);
  }

  /* Add Goal Form */
  .add-goal-form {
    background: rgba(255,255,255,0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    padding: 32px;
    margin-bottom: 40px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.1);
  }

  .add-goal-form h3 {
    color: #1f2937;
    font-size: 1.5rem;
    margin: 0 0 24px 0;
    font-weight: 700;
  }

  .form-grid {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 16px;
    margin-bottom: 16px;
  }

  .form-input, .form-select, .form-textarea {
    padding: 16px;
    border: 2px solid #e5e7eb;
    border-radius: 12px;
    font-size: 1rem;
    transition: border-color 0.3s ease;
    background: white;
  }

  .form-input:focus, .form-select:focus, .form-textarea:focus {
    outline: none;
    border-color: #6366f1;
    box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
  }

  .form-textarea {
    min-height: 100px;
    resize: vertical;
    margin-bottom: 20px;
  }

  .btn-success {
    background: linear-gradient(135deg, #10b981, #059669);
    color: white;
    border: none;
    padding: 16px 32px;
    border-radius: 12px;
    font-size: 1.1rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    width: 100%;
  }

  .btn-success:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 24px rgba(16, 185, 129, 0.3);
  }

  /* Roadmap Section */
  .roadmap-section {
    margin-bottom: 40px;
  }

  .roadmap-section h2 {
    color: white;
    font-size: 2rem;
    font-weight: 700;
    text-align: center;
    margin-bottom: 24px;
    text-shadow: 0 2px 4px rgba(0,0,0,0.3);
  }

  .roadmap-container {
    background: rgba(255,255,255,0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    padding: 32px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    overflow-x: auto;
  }

  .empty-state {
    text-align: center;
    padding: 60px 20px;
    background: rgba(255,255,255,0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
  }

  .empty-icon {
    font-size: 4rem;
    margin-bottom: 16px;
  }

  .empty-state h3 {
    color: #374151;
    font-size: 1.5rem;
    margin: 0 0 8px 0;
  }

  .empty-state p {
    color: #6b7280;
    font-size: 1.1rem;
  }

  /* Goals Section */
  .goals-section h2 {
    color: white;
    font-size: 2rem;
    font-weight: 700;
    text-align: center;
    margin-bottom: 24px;
    text-shadow: 0 2px 4px rgba(0,0,0,0.3);
  }

  .goals-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
    gap: 24px;
  }

  .goal-card {
    background: rgba(255,255,255,0.95);
    backdrop-filter: blur(10px);
    border-radius: 16px;
    padding: 24px;
    box-shadow: 0 8px 32px rgba(0,0,0,0.1);
    transition: all 0.3s ease;
    border: 2px solid transparent;
  }

  .goal-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 40px rgba(0,0,0,0.15);
  }

  .goal-card.completed {
    border-color: #10b981;
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(255,255,255,0.95));
  }

  .goal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
  }

  .goal-category {
    background: linear-gradient(135deg, #6366f1, #8b5cf6);
    color: white;
    padding: 6px 12px;
    border-radius: 20px;
    font-size: 0.9rem;
    font-weight: 600;
    text-transform: capitalize;
  }

  .delete-btn {
    background: #ef4444;
    color: white;
    border: none;
    width: 32px;
    height: 32px;
    border-radius: 8px;
    cursor: pointer;
    font-size: 0.9rem;
    transition: all 0.3s ease;
  }

  .delete-btn:hover {
    background: #dc2626;
    transform: scale(1.1);
  }

  .goal-title {
    font-size: 1.3rem;
    font-weight: 700;
    color: #1f2937;
    margin: 0 0 12px 0;
  }

  .goal-description {
    color: #6b7280;
    line-height: 1.6;
    margin: 0 0 16px 0;
  }

  .status-indicator {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 20px;
  }

  .status-dot {
    width: 12px;
    height: 12px;
    border-radius: 50%;
  }

  .status-text {
    font-weight: 600;
    color: #374151;
  }

  .goal-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .status-btn {
    flex: 1;
    padding: 10px 16px;
    border: 2px solid #e5e7eb;
    border-radius: 8px;
    background: white;
    color: #6b7280;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.3s ease;
    min-width: 100px;
  }

  .status-btn:hover {
    border-color: #6366f1;
    color: #6366f1;
  }

  .status-btn.active {
    background: #6366f1;
    border-color: #6366f1;
    color: white;
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .header-content h1 {
      font-size: 2rem;
    }
    
    .stats-grid {
      grid-template-columns: repeat(2, 1fr);
    }
    
    .form-grid {
      grid-template-columns: 1fr;
    }
    
    .goals-grid {
      grid-template-columns: 1fr;
    }
    
    .goal-actions {
      flex-direction: column;
    }
    
    .status-btn {
      min-width: auto;
    }
  }

  /* Mermaid Styling */
  :global(.mermaid) {
    display: flex;
    justify-content: center;
  }

  :global(.mermaid svg) {
    max-width: 100%;
    height: auto;
  }
</style>