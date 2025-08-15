/**
 * FinOps Agent Metrics Tracker
 * Tracks agent performance metrics over time for improvement analysis
 */

class MetricsTracker {
  constructor() {
    this.metrics = {
      agents: {},
      prompts: {},
      llmValidation: {},
      overall: {
        totalTests: 0,
        successfulTests: 0,
        failedTests: 0,
        averageResponseTime: 0,
        consensusRate: 0,
        hallucinationRate: 0
      },
      timeline: []
    };
    
    this.benchmarks = this.loadBenchmarks();
    this.improvementTargets = this.loadImprovementTargets();
  }

  /**
   * Load performance benchmarks
   */
  loadBenchmarks() {
    return {
      responseTime: {
        excellent: 1000,  // < 1 second
        good: 3000,       // < 3 seconds
        acceptable: 5000, // < 5 seconds
        poor: 10000       // > 10 seconds
      },
      accuracy: {
        excellent: 95,    // > 95%
        good: 85,         // > 85%
        acceptable: 75,   // > 75%
        poor: 0           // < 75%
      },
      consensus: {
        high: 80,         // > 80% agreement
        medium: 60,       // > 60% agreement
        low: 40,          // > 40% agreement
        none: 0           // < 40% agreement
      },
      hallucination: {
        none: 0,          // 0%
        low: 2,           // < 2%
        medium: 5,        // < 5%
        high: 10          // > 10%
      }
    };
  }

  /**
   * Load improvement targets
   */
  loadImprovementTargets() {
    return {
      weekly: {
        accuracyImprovement: 2,      // 2% per week
        responseTimeReduction: 5,    // 5% faster per week
        consensusIncrease: 3,         // 3% per week
        hallucinationReduction: 10   // 10% reduction per week
      },
      monthly: {
        accuracyTarget: 90,          // 90% accuracy
        responseTimeTarget: 2000,    // 2 seconds average
        consensusTarget: 85,          // 85% consensus
        hallucinationTarget: 1        // < 1% hallucination
      }
    };
  }

  /**
   * Track agent test result
   */
  trackAgentTest(agentName, testResult) {
    if (!this.metrics.agents[agentName]) {
      this.metrics.agents[agentName] = {
        totalTests: 0,
        successfulTests: 0,
        failedTests: 0,
        responseTimes: [],
        accuracyScores: [],
        complexityBreakdown: {
          low: { total: 0, successful: 0 },
          medium: { total: 0, successful: 0 },
          high: { total: 0, successful: 0 },
          critical: { total: 0, successful: 0 }
        },
        categoryPerformance: {},
        timeline: []
      };
    }
    
    const agentMetrics = this.metrics.agents[agentName];
    
    // Update basic counts
    agentMetrics.totalTests++;
    if (testResult.passed) {
      agentMetrics.successfulTests++;
    } else {
      agentMetrics.failedTests++;
    }
    
    // Track response time
    if (testResult.responseTime) {
      agentMetrics.responseTimes.push(testResult.responseTime);
    }
    
    // Track accuracy
    if (testResult.accuracyScore !== undefined) {
      agentMetrics.accuracyScores.push(testResult.accuracyScore);
    }
    
    // Track by complexity
    if (testResult.complexity) {
      const complexity = agentMetrics.complexityBreakdown[testResult.complexity];
      if (complexity) {
        complexity.total++;
        if (testResult.passed) {
          complexity.successful++;
        }
      }
    }
    
    // Track by category
    if (testResult.category) {
      if (!agentMetrics.categoryPerformance[testResult.category]) {
        agentMetrics.categoryPerformance[testResult.category] = {
          total: 0,
          successful: 0
        };
      }
      agentMetrics.categoryPerformance[testResult.category].total++;
      if (testResult.passed) {
        agentMetrics.categoryPerformance[testResult.category].successful++;
      }
    }
    
    // Add to timeline
    agentMetrics.timeline.push({
      timestamp: new Date().toISOString(),
      testId: testResult.testId,
      passed: testResult.passed,
      responseTime: testResult.responseTime,
      complexity: testResult.complexity
    });
    
    // Update overall metrics
    this.updateOverallMetrics();
    
    return this.getAgentMetrics(agentName);
  }

  /**
   * Track prompt validation result
   */
  trackPromptValidation(validationResult) {
    const promptId = validationResult.promptId || `prompt-${Date.now()}`;
    
    if (!this.metrics.prompts[promptId]) {
      this.metrics.prompts[promptId] = {
        prompt: validationResult.prompt,
        llmResponses: {},
        consensusScore: 0,
        hallucinationDetected: false,
        validationTime: null,
        agentTests: []
      };
    }
    
    const promptMetrics = this.metrics.prompts[promptId];
    
    // Track LLM responses
    if (validationResult.llmResponses) {
      for (const [llm, response] of Object.entries(validationResult.llmResponses)) {
        promptMetrics.llmResponses[llm] = {
          responded: !response.error,
          responseTime: response.responseTime,
          confidence: response.confidence
        };
      }
    }
    
    // Track consensus
    if (validationResult.consensus) {
      promptMetrics.consensusScore = validationResult.consensus.score;
    }
    
    // Track hallucination
    if (validationResult.hallucination) {
      promptMetrics.hallucinationDetected = validationResult.hallucination.detected;
    }
    
    promptMetrics.validationTime = new Date().toISOString();
    
    // Update LLM validation metrics
    this.updateLLMValidationMetrics(validationResult);
    
    return promptMetrics;
  }

  /**
   * Track LLM performance
   */
  trackLLMPerformance(llmName, performance) {
    if (!this.metrics.llmValidation[llmName]) {
      this.metrics.llmValidation[llmName] = {
        totalQueries: 0,
        successfulQueries: 0,
        failedQueries: 0,
        responseTimes: [],
        hallucinationCount: 0,
        consensusParticipation: 0,
        avgConfidence: 0
      };
    }
    
    const llmMetrics = this.metrics.llmValidation[llmName];
    
    llmMetrics.totalQueries++;
    if (performance.success) {
      llmMetrics.successfulQueries++;
    } else {
      llmMetrics.failedQueries++;
    }
    
    if (performance.responseTime) {
      llmMetrics.responseTimes.push(performance.responseTime);
    }
    
    if (performance.hallucination) {
      llmMetrics.hallucinationCount++;
    }
    
    if (performance.inConsensus) {
      llmMetrics.consensusParticipation++;
    }
    
    if (performance.confidence) {
      const currentAvg = llmMetrics.avgConfidence;
      const count = llmMetrics.totalQueries - 1;
      llmMetrics.avgConfidence = (currentAvg * count + performance.confidence) / llmMetrics.totalQueries;
    }
    
    return llmMetrics;
  }

  /**
   * Update overall metrics
   */
  updateOverallMetrics() {
    let totalTests = 0;
    let successfulTests = 0;
    let totalResponseTime = 0;
    let responseCount = 0;
    
    for (const agent of Object.values(this.metrics.agents)) {
      totalTests += agent.totalTests;
      successfulTests += agent.successfulTests;
      
      for (const time of agent.responseTimes) {
        totalResponseTime += time;
        responseCount++;
      }
    }
    
    this.metrics.overall.totalTests = totalTests;
    this.metrics.overall.successfulTests = successfulTests;
    this.metrics.overall.failedTests = totalTests - successfulTests;
    this.metrics.overall.averageResponseTime = responseCount > 0 
      ? totalResponseTime / responseCount 
      : 0;
    
    // Add to timeline
    this.metrics.timeline.push({
      timestamp: new Date().toISOString(),
      totalTests,
      successfulTests,
      averageResponseTime: this.metrics.overall.averageResponseTime,
      consensusRate: this.metrics.overall.consensusRate,
      hallucinationRate: this.metrics.overall.hallucinationRate
    });
    
    // Keep only last 1000 timeline entries
    if (this.metrics.timeline.length > 1000) {
      this.metrics.timeline = this.metrics.timeline.slice(-1000);
    }
  }

  /**
   * Update LLM validation metrics
   */
  updateLLMValidationMetrics(validationResult) {
    let totalConsensus = 0;
    let consensusCount = 0;
    let hallucinationCount = 0;
    let validationCount = 0;
    
    for (const prompt of Object.values(this.metrics.prompts)) {
      if (prompt.consensusScore !== undefined) {
        totalConsensus += prompt.consensusScore;
        consensusCount++;
      }
      if (prompt.hallucinationDetected) {
        hallucinationCount++;
      }
      validationCount++;
    }
    
    this.metrics.overall.consensusRate = consensusCount > 0 
      ? (totalConsensus / consensusCount) * 100 
      : 0;
    
    this.metrics.overall.hallucinationRate = validationCount > 0
      ? (hallucinationCount / validationCount) * 100
      : 0;
  }

  /**
   * Get agent metrics
   */
  getAgentMetrics(agentName) {
    const agent = this.metrics.agents[agentName];
    if (!agent) return null;
    
    const avgResponseTime = agent.responseTimes.length > 0
      ? agent.responseTimes.reduce((a, b) => a + b, 0) / agent.responseTimes.length
      : 0;
    
    const avgAccuracy = agent.accuracyScores.length > 0
      ? agent.accuracyScores.reduce((a, b) => a + b, 0) / agent.accuracyScores.length
      : 0;
    
    const successRate = agent.totalTests > 0
      ? (agent.successfulTests / agent.totalTests) * 100
      : 0;
    
    return {
      agentName,
      totalTests: agent.totalTests,
      successRate,
      avgResponseTime,
      avgAccuracy,
      complexityPerformance: this.calculateComplexityPerformance(agent.complexityBreakdown),
      categoryPerformance: this.calculateCategoryPerformance(agent.categoryPerformance),
      performanceRating: this.ratePerformance(successRate, avgResponseTime),
      improvementNeeded: this.identifyImprovementAreas(agent)
    };
  }

  /**
   * Calculate complexity performance
   */
  calculateComplexityPerformance(breakdown) {
    const performance = {};
    
    for (const [complexity, data] of Object.entries(breakdown)) {
      performance[complexity] = {
        total: data.total,
        successRate: data.total > 0 ? (data.successful / data.total) * 100 : 0
      };
    }
    
    return performance;
  }

  /**
   * Calculate category performance
   */
  calculateCategoryPerformance(categories) {
    const performance = {};
    
    for (const [category, data] of Object.entries(categories)) {
      performance[category] = {
        total: data.total,
        successRate: data.total > 0 ? (data.successful / data.total) * 100 : 0
      };
    }
    
    return performance;
  }

  /**
   * Rate performance
   */
  ratePerformance(successRate, avgResponseTime) {
    let rating = 0;
    let level = 'poor';
    
    // Success rate rating (0-50 points)
    if (successRate >= this.benchmarks.accuracy.excellent) {
      rating += 50;
    } else if (successRate >= this.benchmarks.accuracy.good) {
      rating += 40;
    } else if (successRate >= this.benchmarks.accuracy.acceptable) {
      rating += 25;
    } else {
      rating += 10;
    }
    
    // Response time rating (0-50 points)
    if (avgResponseTime <= this.benchmarks.responseTime.excellent) {
      rating += 50;
    } else if (avgResponseTime <= this.benchmarks.responseTime.good) {
      rating += 40;
    } else if (avgResponseTime <= this.benchmarks.responseTime.acceptable) {
      rating += 25;
    } else {
      rating += 10;
    }
    
    // Determine level
    if (rating >= 90) {
      level = 'excellent';
    } else if (rating >= 75) {
      level = 'good';
    } else if (rating >= 50) {
      level = 'acceptable';
    }
    
    return { rating, level };
  }

  /**
   * Identify improvement areas
   */
  identifyImprovementAreas(agent) {
    const areas = [];
    
    // Check success rate
    const successRate = agent.totalTests > 0
      ? (agent.successfulTests / agent.totalTests) * 100
      : 0;
    
    if (successRate < this.benchmarks.accuracy.acceptable) {
      areas.push({
        area: 'accuracy',
        current: successRate,
        target: this.benchmarks.accuracy.acceptable,
        priority: 'high'
      });
    }
    
    // Check response time
    const avgResponseTime = agent.responseTimes.length > 0
      ? agent.responseTimes.reduce((a, b) => a + b, 0) / agent.responseTimes.length
      : 0;
    
    if (avgResponseTime > this.benchmarks.responseTime.acceptable) {
      areas.push({
        area: 'response_time',
        current: avgResponseTime,
        target: this.benchmarks.responseTime.acceptable,
        priority: 'medium'
      });
    }
    
    // Check complexity handling
    for (const [complexity, data] of Object.entries(agent.complexityBreakdown)) {
      const complexitySuccess = data.total > 0 ? (data.successful / data.total) * 100 : 0;
      if (complexitySuccess < 70 && data.total > 5) {
        areas.push({
          area: `${complexity}_complexity`,
          current: complexitySuccess,
          target: 70,
          priority: complexity === 'critical' ? 'high' : 'medium'
        });
      }
    }
    
    return areas;
  }

  /**
   * Generate improvement report
   */
  generateImprovementReport() {
    const report = {
      timestamp: new Date().toISOString(),
      overallMetrics: this.metrics.overall,
      agentPerformance: {},
      llmPerformance: {},
      improvements: {
        achieved: [],
        pending: [],
        recommendations: []
      }
    };
    
    // Agent performance
    for (const [agentName, agent] of Object.entries(this.metrics.agents)) {
      report.agentPerformance[agentName] = this.getAgentMetrics(agentName);
    }
    
    // LLM performance
    for (const [llmName, llm] of Object.entries(this.metrics.llmValidation)) {
      const avgResponseTime = llm.responseTimes.length > 0
        ? llm.responseTimes.reduce((a, b) => a + b, 0) / llm.responseTimes.length
        : 0;
      
      report.llmPerformance[llmName] = {
        successRate: llm.totalQueries > 0 ? (llm.successfulQueries / llm.totalQueries) * 100 : 0,
        avgResponseTime,
        hallucinationRate: llm.totalQueries > 0 ? (llm.hallucinationCount / llm.totalQueries) * 100 : 0,
        consensusParticipation: llm.totalQueries > 0 ? (llm.consensusParticipation / llm.totalQueries) * 100 : 0,
        avgConfidence: llm.avgConfidence
      };
    }
    
    // Analyze improvements
    report.improvements = this.analyzeImprovements();
    
    return report;
  }

  /**
   * Analyze improvements over time
   */
  analyzeImprovements() {
    const improvements = {
      achieved: [],
      pending: [],
      recommendations: []
    };
    
    // Compare current to past performance
    if (this.metrics.timeline.length > 10) {
      const current = this.metrics.timeline[this.metrics.timeline.length - 1];
      const past = this.metrics.timeline[this.metrics.timeline.length - 10];
      
      // Check success rate improvement
      const currentSuccess = this.metrics.overall.totalTests > 0
        ? (this.metrics.overall.successfulTests / this.metrics.overall.totalTests) * 100
        : 0;
      const pastSuccess = past.totalTests > 0
        ? (past.successfulTests / past.totalTests) * 100
        : 0;
      
      if (currentSuccess > pastSuccess + 5) {
        improvements.achieved.push({
          metric: 'success_rate',
          improvement: currentSuccess - pastSuccess,
          timeframe: '10 tests'
        });
      }
      
      // Check response time improvement
      if (current.averageResponseTime < past.averageResponseTime * 0.9) {
        improvements.achieved.push({
          metric: 'response_time',
          improvement: ((past.averageResponseTime - current.averageResponseTime) / past.averageResponseTime) * 100,
          timeframe: '10 tests'
        });
      }
    }
    
    // Identify pending improvements
    if (this.metrics.overall.consensusRate < this.improvementTargets.monthly.consensusTarget) {
      improvements.pending.push({
        metric: 'consensus_rate',
        current: this.metrics.overall.consensusRate,
        target: this.improvementTargets.monthly.consensusTarget,
        gap: this.improvementTargets.monthly.consensusTarget - this.metrics.overall.consensusRate
      });
    }
    
    // Generate recommendations
    improvements.recommendations = this.generateRecommendations();
    
    return improvements;
  }

  /**
   * Generate recommendations
   */
  generateRecommendations() {
    const recommendations = [];
    
    // Check overall accuracy
    const overallSuccess = this.metrics.overall.totalTests > 0
      ? (this.metrics.overall.successfulTests / this.metrics.overall.totalTests) * 100
      : 0;
    
    if (overallSuccess < 80) {
      recommendations.push({
        priority: 'high',
        area: 'accuracy',
        recommendation: 'Focus on improving prompt clarity and agent training for better accuracy',
        expectedImpact: '10-15% accuracy improvement'
      });
    }
    
    // Check consensus rate
    if (this.metrics.overall.consensusRate < 70) {
      recommendations.push({
        priority: 'high',
        area: 'validation',
        recommendation: 'Increase LLM consensus by refining question generation process',
        expectedImpact: 'Reduce hallucination risk by 50%'
      });
    }
    
    // Check response times
    if (this.metrics.overall.averageResponseTime > 5000) {
      recommendations.push({
        priority: 'medium',
        area: 'performance',
        recommendation: 'Optimize agent decision logic and implement caching',
        expectedImpact: '30-40% response time reduction'
      });
    }
    
    // Agent-specific recommendations
    for (const [agentName, metrics] of Object.entries(this.metrics.agents)) {
      const agentMetrics = this.getAgentMetrics(agentName);
      if (agentMetrics.performanceRating.level === 'poor') {
        recommendations.push({
          priority: 'high',
          area: `agent_${agentName}`,
          recommendation: `Retrain ${agentName} with focus on ${agentMetrics.improvementNeeded[0]?.area || 'accuracy'}`,
          expectedImpact: 'Bring agent to acceptable performance level'
        });
      }
    }
    
    return recommendations;
  }

  /**
   * Export metrics for visualization
   */
  exportMetrics(format = 'json') {
    const exportData = {
      timestamp: new Date().toISOString(),
      metrics: this.metrics,
      report: this.generateImprovementReport(),
      benchmarks: this.benchmarks,
      targets: this.improvementTargets
    };
    
    if (format === 'json') {
      return JSON.stringify(exportData, null, 2);
    }
    
    return exportData;
  }
}

module.exports = MetricsTracker;