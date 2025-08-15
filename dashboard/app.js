/**
 * FinOps Agent Dashboard Application
 * Integrated dashboard based on v0 prototype with local server connections
 */

class FinOpsDashboard {
  constructor() {
    this.state = {
      servers: [
        { port: 3001, name: 'Multi-LLM Validator', online: false, lastCheck: new Date() },
        { port: 8080, name: 'Agent Orchestrator', online: false, lastCheck: new Date() }
      ],
      metrics: this.getDefaultMetrics(),
      llmStatus: this.getDefaultLLMStatus(),
      agents: this.getDefaultAgents(),
      testResults: [],
      recommendations: [],
      timeline: [],
      lastUpdate: new Date()
    };
    
    this.charts = {};
    this.pollInterval = null;
    this.init();
  }

  getDefaultMetrics() {
    return [
      { label: 'Overall Success Rate', value: 87.3, change: 2.4, trend: 'up', category: 'success', unit: '%' },
      { label: 'LLM Consensus Rate', value: 82.5, change: 5.1, trend: 'up', category: 'success', unit: '%' },
      { label: 'Hallucination Rate', value: 1.8, change: -0.7, trend: 'down', category: 'danger', unit: '%' },
      { label: 'Avg Response Time', value: 2.3, change: 0.2, trend: 'up', category: 'warning', unit: 's' },
      { label: 'Tests Completed', value: 1247, change: 147, trend: 'up', category: 'success', unit: '' },
      { label: 'Active Agents', value: 12, change: 0, trend: 'stable', category: 'success', unit: '' }
    ];
  }

  getDefaultLLMStatus() {
    return [
      {
        name: 'OpenAI',
        online: false,
        metrics: { responseRate: 98, avgTime: 1.8, consensusRate: 85, confidence: 91 },
        lastResponse: ''
      },
      {
        name: 'Claude',
        online: false,
        metrics: { responseRate: 97, avgTime: 2.1, consensusRate: 88, confidence: 93 },
        lastResponse: ''
      },
      {
        name: 'Grok',
        online: false,
        metrics: { responseRate: 95, avgTime: 1.5, consensusRate: 82, confidence: 89 },
        lastResponse: ''
      },
      {
        name: 'Perplexity',
        online: false,
        metrics: { responseRate: 92, avgTime: 2.8, consensusRate: 79, confidence: 86 },
        lastResponse: ''
      },
      {
        name: 'Google',
        online: false,
        metrics: { responseRate: 94, avgTime: 2.2, consensusRate: 83, confidence: 88 },
        lastResponse: ''
      }
    ];
  }

  getDefaultAgents() {
    return [
      { name: 'CFO-Agent', score: 92, tests: 145, avgTime: 1.2, trend: [88, 89, 90, 91, 92, 92, 92] },
      { name: 'Financial-Controller', score: 88, tests: 203, avgTime: 1.5, trend: [85, 86, 86, 87, 88, 88, 88] },
      { name: 'AP-Processor', score: 85, tests: 312, avgTime: 0.8, trend: [82, 83, 84, 84, 85, 85, 85] },
      { name: 'AR-Processor', score: 90, tests: 289, avgTime: 0.9, trend: [88, 88, 89, 89, 90, 90, 90] },
      { name: 'Treasury-Manager', score: 87, tests: 156, avgTime: 1.3, trend: [85, 86, 86, 87, 87, 87, 87] },
      { name: 'Tax-Compliance', score: 94, tests: 98, avgTime: 2.1, trend: [92, 93, 93, 94, 94, 94, 94] },
      { name: 'Audit-Manager', score: 91, tests: 87, avgTime: 1.8, trend: [89, 90, 90, 91, 91, 91, 91] }
    ];
  }

  async init() {
    // Load saved state from localStorage
    this.loadState();
    
    // Start polling servers
    this.startPolling();
    
    // Initialize charts
    setTimeout(() => this.initializeCharts(), 100);
    
    // Set up event listeners
    this.setupEventListeners();
    
    // Initial server check
    await this.checkServers();
    
    // Initial data fetch
    await this.fetchAllData();
  }

  loadState() {
    try {
      const savedMetrics = localStorage.getItem('finops_metrics');
      if (savedMetrics) {
        const parsed = JSON.parse(savedMetrics);
        if (parsed.metrics) {
          this.state.metrics = parsed.metrics;
        }
      }
      
      const savedLLM = localStorage.getItem('finops_llm_status');
      if (savedLLM) {
        const parsed = JSON.parse(savedLLM);
        if (parsed.llms) {
          this.state.llmStatus = parsed.llms;
        }
      }
      
      const savedTimeline = localStorage.getItem('finops_timeline');
      if (savedTimeline) {
        this.state.timeline = JSON.parse(savedTimeline);
      }
    } catch (error) {
      console.error('Error loading saved state:', error);
    }
  }

  saveState() {
    try {
      localStorage.setItem('finops_metrics', JSON.stringify({
        metrics: this.state.metrics,
        lastUpdate: Date.now()
      }));
      
      localStorage.setItem('finops_llm_status', JSON.stringify({
        llms: this.state.llmStatus,
        lastUpdate: Date.now()
      }));
      
      localStorage.setItem('finops_timeline', JSON.stringify(this.state.timeline));
    } catch (error) {
      console.error('Error saving state:', error);
    }
  }

  async checkServers() {
    for (let server of this.state.servers) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 2000);
        
        const response = await fetch(`http://localhost:${server.port}/health`, {
          method: 'GET',
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        server.online = response.ok;
        server.lastCheck = new Date();
      } catch (error) {
        server.online = false;
        server.lastCheck = new Date();
      }
    }
    
    this.updateServerStatus();
  }

  updateServerStatus() {
    const statusElements = document.querySelectorAll('.server-status');
    statusElements.forEach((elem, index) => {
      const server = this.state.servers[index];
      if (server) {
        elem.classList.toggle('online', server.online);
        elem.querySelector('.status-text').textContent = 
          server.online ? 'Online' : 'Offline';
      }
    });
    
    // Update main status indicator
    const allOnline = this.state.servers.every(s => s.online);
    const anyOnline = this.state.servers.some(s => s.online);
    
    const mainStatus = document.getElementById('system-status');
    if (mainStatus) {
      mainStatus.className = allOnline ? 'status-dot active' : 
                            anyOnline ? 'status-dot warning' : 'status-dot error';
      
      const statusText = document.getElementById('status-text');
      if (statusText) {
        statusText.textContent = allOnline ? 'All Systems Online' :
                                anyOnline ? 'Partial Connection' : 'Systems Offline';
      }
    }
  }

  async fetchAllData() {
    const promises = [
      this.fetchMetrics(),
      this.fetchLLMStatus(),
      this.fetchAgentStatus(),
      this.fetchRecommendations()
    ];
    
    await Promise.allSettled(promises);
    this.updateDisplay();
    this.state.lastUpdate = new Date();
    document.getElementById('last-update').textContent = 
      `Last Update: ${this.state.lastUpdate.toLocaleTimeString()}`;
  }

  async fetchMetrics() {
    try {
      const response = await fetch('http://localhost:3001/metrics', {
        signal: AbortSignal.timeout(3000)
      });
      
      if (response.ok) {
        const data = await response.json();
        
        // Update metrics with real data
        if (data.overall) {
          this.state.metrics[0].value = parseFloat(
            ((data.overall.successfulTests / data.overall.totalTests) * 100).toFixed(1)
          );
          this.state.metrics[1].value = parseFloat(data.overall.consensusRate?.toFixed(1) || 82.5);
          this.state.metrics[2].value = parseFloat(data.overall.hallucinationRate?.toFixed(1) || 1.8);
          this.state.metrics[3].value = parseFloat(
            (data.overall.averageResponseTime / 1000).toFixed(2) || 2.3
          );
          this.state.metrics[4].value = data.overall.totalTests || 1247;
        }
        
        // Add to timeline
        this.addToTimeline({
          timestamp: new Date(),
          successRate: this.state.metrics[0].value,
          consensusRate: this.state.metrics[1].value,
          responseTime: this.state.metrics[3].value
        });
        
        this.saveState();
      }
    } catch (error) {
      console.log('Using cached metrics data');
    }
  }

  async fetchLLMStatus() {
    try {
      const response = await fetch('http://localhost:3001/health', {
        signal: AbortSignal.timeout(3000)
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.llms) {
          // Map server LLM data to our format
          data.llms.forEach(llm => {
            const existing = this.state.llmStatus.find(l => l.name === llm);
            if (existing) {
              existing.online = true;
            }
          });
        }
        
        this.saveState();
      }
    } catch (error) {
      console.log('LLM status check failed, using defaults');
    }
  }

  async fetchAgentStatus() {
    // In production, this would fetch from the orchestrator
    // For now, simulate with slight variations
    this.state.agents.forEach(agent => {
      // Simulate performance variations
      const variation = (Math.random() - 0.5) * 2;
      agent.score = Math.max(0, Math.min(100, agent.score + variation));
      agent.trend.push(agent.score);
      agent.trend = agent.trend.slice(-7);
    });
  }

  async fetchRecommendations() {
    // Generate recommendations based on current metrics
    const recommendations = [];
    
    if (this.state.metrics[0].value < 90) {
      recommendations.push({
        priority: 'high',
        area: 'accuracy',
        message: 'Overall success rate below 90%. Review agent training data.',
        impact: '10-15% improvement expected'
      });
    }
    
    if (this.state.metrics[3].value > 3) {
      recommendations.push({
        priority: 'medium',
        area: 'performance',
        message: 'Response times exceeding 3 seconds. Consider caching frequent queries.',
        impact: '30-40% speed improvement'
      });
    }
    
    if (this.state.metrics[1].value < 80) {
      recommendations.push({
        priority: 'high',
        area: 'validation',
        message: 'LLM consensus below 80%. Refine prompt generation process.',
        impact: 'Reduce hallucination risk by 50%'
      });
    }
    
    this.state.recommendations = recommendations;
  }

  addToTimeline(dataPoint) {
    this.state.timeline.push(dataPoint);
    
    // Keep only last 100 points
    if (this.state.timeline.length > 100) {
      this.state.timeline = this.state.timeline.slice(-100);
    }
    
    // Update chart if exists
    if (this.charts.performance) {
      this.updatePerformanceChart();
    }
  }

  updateDisplay() {
    // Update metric cards
    this.state.metrics.forEach((metric, index) => {
      const card = document.getElementById(`metric-${index}`);
      if (card) {
        card.querySelector('.metric-value').textContent = 
          typeof metric.value === 'number' && metric.unit === '%' 
            ? metric.value + metric.unit
            : metric.value.toLocaleString() + (metric.unit || '');
        
        const changeElem = card.querySelector('.metric-change');
        if (changeElem) {
          const changeText = metric.change > 0 ? `↑ +${metric.change}` : 
                           metric.change < 0 ? `↓ ${metric.change}` : '→ 0';
          changeElem.textContent = changeText + (metric.unit === '%' ? '%' : '');
          changeElem.className = `metric-change ${metric.trend}`;
        }
      }
    });
    
    // Update LLM cards
    this.state.llmStatus.forEach((llm, index) => {
      const card = document.getElementById(`llm-${index}`);
      if (card) {
        card.classList.toggle('online', llm.online);
        
        // Update metrics within card
        Object.entries(llm.metrics).forEach(([key, value]) => {
          const elem = card.querySelector(`.${key}`);
          if (elem) {
            elem.textContent = value + (key === 'avgTime' ? 's' : '%');
          }
        });
      }
    });
    
    // Update agent list
    const agentList = document.getElementById('agent-list');
    if (agentList) {
      agentList.innerHTML = this.state.agents.map(agent => `
        <div class="agent-item">
          <span class="agent-name">${agent.name}</span>
          <div class="agent-score">
            <div class="score-bar">
              <div class="score-fill" style="width: ${agent.score}%"></div>
            </div>
            <span>${agent.score.toFixed(0)}%</span>
          </div>
        </div>
      `).join('');
    }
    
    // Update recommendations
    const recoList = document.getElementById('recommendations');
    if (recoList) {
      recoList.innerHTML = this.state.recommendations.map(rec => `
        <div class="recommendation ${rec.priority}">
          <strong>${rec.priority.toUpperCase()} Priority:</strong> ${rec.message}
          <br><small>Expected Impact: ${rec.impact}</small>
        </div>
      `).join('');
    }
  }

  initializeCharts() {
    // Performance trend chart
    const ctx = document.getElementById('performance-chart');
    if (ctx) {
      this.charts.performance = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
          labels: this.getTimeLabels(),
          datasets: [
            {
              label: 'Success Rate',
              data: this.state.timeline.map(t => t.successRate || 0),
              borderColor: '#4caf50',
              backgroundColor: 'rgba(76, 175, 80, 0.1)',
              tension: 0.4
            },
            {
              label: 'Consensus Rate',
              data: this.state.timeline.map(t => t.consensusRate || 0),
              borderColor: '#2196f3',
              backgroundColor: 'rgba(33, 150, 243, 0.1)',
              tension: 0.4
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: { color: '#fff' }
            }
          },
          scales: {
            x: {
              grid: { color: 'rgba(255, 255, 255, 0.1)' },
              ticks: { color: '#fff' }
            },
            y: {
              grid: { color: 'rgba(255, 255, 255, 0.1)' },
              ticks: { color: '#fff' }
            }
          }
        }
      });
    }
  }

  updatePerformanceChart() {
    if (this.charts.performance) {
      this.charts.performance.data.labels = this.getTimeLabels();
      this.charts.performance.data.datasets[0].data = 
        this.state.timeline.map(t => t.successRate || 0);
      this.charts.performance.data.datasets[1].data = 
        this.state.timeline.map(t => t.consensusRate || 0);
      this.charts.performance.update();
    }
  }

  getTimeLabels() {
    const labels = [];
    const now = new Date();
    for (let i = this.state.timeline.length - 1; i >= 0; i--) {
      const time = new Date(now.getTime() - i * 60000);
      labels.push(time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
    return labels.slice(-20);
  }

  startPolling() {
    // Poll every 5 seconds
    this.pollInterval = setInterval(() => {
      this.checkServers();
      this.fetchAllData();
    }, 5000);
  }

  stopPolling() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  }

  setupEventListeners() {
    // Refresh button
    const refreshBtn = document.getElementById('refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        this.fetchAllData();
      });
    }
    
    // Run test button
    const runTestBtn = document.getElementById('run-test-btn');
    if (runTestBtn) {
      runTestBtn.addEventListener('click', () => {
        this.runTestSuite();
      });
    }
    
    // Export button
    const exportBtn = document.getElementById('export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        this.exportReport();
      });
    }
  }

  async runTestSuite() {
    if (!confirm('Run complete test suite? This may take several minutes.')) {
      return;
    }
    
    try {
      const response = await fetch('http://localhost:3001/generate-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: 'How can we optimize cash flow management?',
          context: 'General operations',
          requirements: 'Standard compliance'
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        alert(`Test suite started. Generated ${data.prompts?.length || 0} test prompts.`);
        
        // Refresh data after a delay
        setTimeout(() => this.fetchAllData(), 3000);
      } else {
        alert('Failed to start test suite. Check server connection.');
      }
    } catch (error) {
      alert('Test suite unavailable. Server may be offline.');
    }
  }

  exportReport() {
    const report = {
      timestamp: new Date().toISOString(),
      metrics: this.state.metrics,
      agents: this.state.agents,
      llmStatus: this.state.llmStatus,
      timeline: this.state.timeline,
      recommendations: this.state.recommendations
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `finops-report-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    alert('Report exported successfully!');
  }
}

// Initialize dashboard when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  window.dashboard = new FinOpsDashboard();
});