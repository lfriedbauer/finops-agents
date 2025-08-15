/**
 * CFO Question Generator
 * Helps CFO create strategic questions for testing financial agents
 * These questions are sent to multiple LLMs for prompt generation
 */

class CFOQuestionGenerator {
  constructor() {
    this.questionTemplates = this.loadQuestionTemplates();
    this.currentQuestions = [];
    this.questionHistory = [];
  }

  /**
   * Load strategic question templates
   */
  loadQuestionTemplates() {
    return {
      operational: {
        cashFlow: [
          "How can we optimize our cash conversion cycle to improve working capital by {target}% within {timeframe}?",
          "What are the risks to our {period} cash forecast given {scenario}?",
          "How should we prioritize payments if cash drops below ${threshold}?",
          "What's the optimal cash reserve level given our {industry} volatility?"
        ],
        costManagement: [
          "Where can we reduce operational costs by {percentage}% without impacting {critical_function}?",
          "How do our {department} costs compare to industry benchmarks?",
          "What's the ROI of automating {process} vs current manual processing?",
          "Which vendor contracts should we renegotiate given {market_condition}?"
        ],
        revenue: [
          "What's the financial impact of losing our {size} largest customer?",
          "How can we improve collection rates from {days}+ day overdue accounts?",
          "What credit terms optimize sales growth vs cash flow risk?",
          "Should we offer {discount}% early payment discounts given our cost of capital?"
        ]
      },
      strategic: {
        growth: [
          "What's the financial feasibility of expanding into {market} within {timeframe}?",
          "How much additional working capital do we need to support {growth}% revenue growth?",
          "Should we pursue organic growth or acquisition given our {metric} targets?",
          "What's the optimal capital structure for our {stage} growth phase?"
        ],
        risk: [
          "What are our top {number} financial risks and their potential impact?",
          "How would a {percentage}% {metric} change affect our financial position?",
          "What's our exposure to {risk_type} and how can we hedge it?",
          "Are our internal controls adequate for {compliance_requirement}?"
        ],
        investment: [
          "What's the NPV and payback period for {investment_type} investment?",
          "Should we lease or buy {asset} given our tax situation?",
          "How should we allocate ${amount} in capital across business units?",
          "What's the opportunity cost of maintaining ${amount} in cash reserves?"
        ]
      },
      compliance: {
        regulatory: [
          "Are we compliant with {regulation} requirements for {process}?",
          "What's the financial impact of new {regulation_type} regulations?",
          "How can we improve our {compliance_area} compliance score?",
          "What controls prevent {violation_type} violations?"
        ],
        audit: [
          "What documentation do we need for the {audit_type} audit?",
          "How can we remediate the {finding_type} audit finding?",
          "Are our {process} processes audit-ready?",
          "What's our readiness score for {standard} compliance?"
        ],
        tax: [
          "How can we optimize our tax position while maintaining compliance?",
          "What's the impact of {tax_change} on our effective tax rate?",
          "Should we change our {structure_type} structure for tax efficiency?",
          "Are we maximizing available tax credits and incentives?"
        ]
      },
      crisis: {
        liquidity: [
          "How do we maintain operations with only {days} days of cash?",
          "What's our contingency plan if {funding_source} becomes unavailable?",
          "Which payments can we defer without legal consequences?",
          "How quickly can we access ${amount} in emergency funding?"
        ],
        fraud: [
          "How do we detect and prevent {fraud_type} fraud?",
          "What's the potential exposure from the {incident_type} incident?",
          "Are our controls adequate to prevent insider fraud?",
          "How do we recover from a ${amount} fraud loss?"
        ],
        disruption: [
          "What's the financial impact of a {duration} {system} system outage?",
          "How do we maintain financial operations during {crisis_type}?",
          "What's our business continuity plan for {scenario}?",
          "Can we meet financial obligations if {event} occurs?"
        ]
      }
    };
  }

  /**
   * Generate question with CFO input
   */
  generateQuestionWithInput(category, subcategory, variables = {}) {
    const templates = this.questionTemplates[category]?.[subcategory];
    
    if (!templates) {
      throw new Error(`Invalid category/subcategory: ${category}/${subcategory}`);
    }
    
    // Select random template or specific one
    const template = variables.templateIndex !== undefined 
      ? templates[variables.templateIndex]
      : templates[Math.floor(Math.random() * templates.length)];
    
    // Replace variables in template
    let question = template;
    for (const [key, value] of Object.entries(variables)) {
      if (key !== 'templateIndex') {
        question = question.replace(`{${key}}`, value);
      }
    }
    
    // Check for unreplaced variables
    const unreplaced = question.match(/\{[^}]+\}/g);
    if (unreplaced) {
      return {
        question,
        complete: false,
        missingVariables: unreplaced.map(v => v.replace(/[{}]/g, ''))
      };
    }
    
    const questionObj = {
      id: `Q-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      category,
      subcategory,
      question,
      variables,
      timestamp: new Date().toISOString(),
      status: 'pending'
    };
    
    this.currentQuestions.push(questionObj);
    this.questionHistory.push(questionObj);
    
    return questionObj;
  }

  /**
   * Generate batch of questions for comprehensive testing
   */
  generateQuestionBatch(options = {}) {
    const { 
      count = 10,
      categories = Object.keys(this.questionTemplates),
      focusArea = null,
      complexity = 'mixed'
    } = options;
    
    const questions = [];
    
    for (let i = 0; i < count; i++) {
      const category = focusArea || categories[Math.floor(Math.random() * categories.length)];
      const subcategories = Object.keys(this.questionTemplates[category]);
      const subcategory = subcategories[Math.floor(Math.random() * subcategories.length)];
      
      // Generate appropriate variables
      const variables = this.generateVariables(category, subcategory, complexity);
      
      const question = this.generateQuestionWithInput(category, subcategory, variables);
      questions.push(question);
    }
    
    return {
      batchId: `BATCH-${Date.now()}`,
      questions,
      options,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Generate variables for template
   */
  generateVariables(category, subcategory, complexity) {
    const variables = {};
    
    // Common variables
    const commonVars = {
      target: () => Math.floor(Math.random() * 30 + 10),
      percentage: () => Math.floor(Math.random() * 30 + 5),
      timeframe: () => ['30 days', '90 days', 'Q1', 'Q2', '6 months', '1 year'][Math.floor(Math.random() * 6)],
      period: () => ['30-day', '60-day', '90-day', 'quarterly', 'annual'][Math.floor(Math.random() * 5)],
      amount: () => (Math.random() * 900000 + 100000).toLocaleString(),
      threshold: () => (Math.random() * 400000 + 100000).toLocaleString(),
      days: () => [30, 60, 90, 120][Math.floor(Math.random() * 4)],
      number: () => [3, 5, 10][Math.floor(Math.random() * 3)],
      duration: () => ['1-day', '3-day', '1-week', '2-week'][Math.floor(Math.random() * 4)]
    };
    
    // Category-specific variables
    const categoryVars = {
      operational: {
        scenario: () => ['recession', 'supply chain disruption', 'customer bankruptcy', 'seasonal downturn'][Math.floor(Math.random() * 4)],
        industry: () => ['SaaS', 'manufacturing', 'retail', 'healthcare'][Math.floor(Math.random() * 4)],
        department: () => ['IT', 'marketing', 'operations', 'sales'][Math.floor(Math.random() * 4)],
        process: () => ['invoice processing', 'expense reporting', 'payroll', 'procurement'][Math.floor(Math.random() * 4)],
        critical_function: () => ['customer service', 'production', 'R&D', 'sales'][Math.floor(Math.random() * 4)],
        market_condition: () => ['inflation', 'recession', 'supply shortage', 'competitive pressure'][Math.floor(Math.random() * 4)],
        size: () => ['top 3', 'top 5', 'largest', 'key'][Math.floor(Math.random() * 4)],
        discount: () => [1, 2, 3, 5][Math.floor(Math.random() * 4)]
      },
      strategic: {
        market: () => ['European', 'Asian', 'Latin American', 'emerging'][Math.floor(Math.random() * 4)],
        growth: () => [20, 30, 50, 100][Math.floor(Math.random() * 4)],
        metric: () => ['EBITDA', 'revenue', 'market share', 'profitability'][Math.floor(Math.random() * 4)],
        stage: () => ['early', 'growth', 'mature', 'turnaround'][Math.floor(Math.random() * 4)],
        risk_type: () => ['currency', 'interest rate', 'commodity', 'credit'][Math.floor(Math.random() * 4)],
        investment_type: () => ['technology', 'equipment', 'facility', 'acquisition'][Math.floor(Math.random() * 4)],
        asset: () => ['equipment', 'vehicles', 'real estate', 'technology'][Math.floor(Math.random() * 4)]
      },
      compliance: {
        regulation: () => ['SOX', 'GDPR', 'CCPA', 'HIPAA'][Math.floor(Math.random() * 4)],
        regulation_type: () => ['data privacy', 'financial reporting', 'environmental', 'labor'][Math.floor(Math.random() * 4)],
        compliance_area: () => ['SOX', 'tax', 'data privacy', 'environmental'][Math.floor(Math.random() * 4)],
        violation_type: () => ['data breach', 'financial misstatement', 'tax', 'regulatory'][Math.floor(Math.random() * 4)],
        audit_type: () => ['financial', 'operational', 'compliance', 'SOX'][Math.floor(Math.random() * 4)],
        finding_type: () => ['control weakness', 'documentation gap', 'process failure', 'segregation of duties'][Math.floor(Math.random() * 4)],
        standard: () => ['ISO 27001', 'SOC 2', 'PCI DSS', 'NIST'][Math.floor(Math.random() * 4)],
        tax_change: () => ['rate increase', 'new regulation', 'credit elimination', 'reporting requirement'][Math.floor(Math.random() * 4)],
        structure_type: () => ['entity', 'ownership', 'operational', 'tax'][Math.floor(Math.random() * 4)]
      },
      crisis: {
        funding_source: () => ['credit line', 'primary bank', 'investor funding', 'revenue stream'][Math.floor(Math.random() * 4)],
        fraud_type: () => ['vendor', 'expense', 'payroll', 'financial reporting'][Math.floor(Math.random() * 4)],
        incident_type: () => ['data breach', 'unauthorized transaction', 'system compromise', 'insider threat'][Math.floor(Math.random() * 4)],
        system: () => ['ERP', 'banking', 'payroll', 'payment processing'][Math.floor(Math.random() * 4)],
        crisis_type: () => ['pandemic', 'natural disaster', 'cyber attack', 'economic crisis'][Math.floor(Math.random() * 4)],
        event: () => ['bank failure', 'major customer loss', 'supply chain breakdown', 'regulatory action'][Math.floor(Math.random() * 4)]
      }
    };
    
    // Apply common variables
    for (const [key, generator] of Object.entries(commonVars)) {
      if (Math.random() > 0.5) { // 50% chance to include each common variable
        variables[key] = generator();
      }
    }
    
    // Apply category-specific variables
    if (categoryVars[category]) {
      for (const [key, generator] of Object.entries(categoryVars[category])) {
        if (Math.random() > 0.3) { // 70% chance to include category variables
          variables[key] = generator();
        }
      }
    }
    
    return variables;
  }

  /**
   * Interactive question builder
   */
  buildQuestionInteractive() {
    console.log('\n=== CFO Question Builder ===\n');
    
    // This would be interactive in a real implementation
    const steps = {
      selectCategory: () => {
        const categories = Object.keys(this.questionTemplates);
        console.log('Available categories:');
        categories.forEach((cat, i) => console.log(`  ${i + 1}. ${cat}`));
        return categories;
      },
      selectSubcategory: (category) => {
        const subcategories = Object.keys(this.questionTemplates[category]);
        console.log(`\nSubcategories for ${category}:`);
        subcategories.forEach((sub, i) => console.log(`  ${i + 1}. ${sub}`));
        return subcategories;
      },
      selectTemplate: (category, subcategory) => {
        const templates = this.questionTemplates[category][subcategory];
        console.log(`\nAvailable templates:`);
        templates.forEach((template, i) => console.log(`  ${i + 1}. ${template}`));
        return templates;
      },
      fillVariables: (template) => {
        const variables = template.match(/\{[^}]+\}/g) || [];
        console.log(`\nVariables to fill:`);
        variables.forEach(v => console.log(`  ${v}`));
        return variables;
      }
    };
    
    return steps;
  }

  /**
   * Format question for LLM submission
   */
  formatForLLM(question, additionalContext = {}) {
    return {
      question: question.question,
      context: {
        category: question.category,
        subcategory: question.subcategory,
        businessContext: additionalContext.businessContext || 'General financial operations',
        industry: additionalContext.industry || 'Technology',
        companySize: additionalContext.companySize || 'Mid-market',
        urgency: additionalContext.urgency || 'standard',
        complianceRequirements: additionalContext.compliance || ['SOX', 'GAAP'],
        riskTolerance: additionalContext.riskTolerance || 'moderate'
      },
      requirements: {
        generatePrompts: true,
        promptCount: additionalContext.promptCount || 5,
        complexityLevels: ['low', 'medium', 'high', 'critical'],
        includeMetrics: true,
        includeCompliance: true,
        validateAssumptions: true
      },
      metadata: {
        questionId: question.id,
        timestamp: question.timestamp,
        requestedBy: 'CFO',
        purpose: 'agent_testing'
      }
    };
  }

  /**
   * Get question statistics
   */
  getStatistics() {
    const stats = {
      totalQuestions: this.questionHistory.length,
      currentPending: this.currentQuestions.filter(q => q.status === 'pending').length,
      byCategory: {},
      bySubcategory: {},
      recentQuestions: this.questionHistory.slice(-10)
    };
    
    // Calculate category breakdown
    for (const question of this.questionHistory) {
      stats.byCategory[question.category] = (stats.byCategory[question.category] || 0) + 1;
      const key = `${question.category}/${question.subcategory}`;
      stats.bySubcategory[key] = (stats.bySubcategory[key] || 0) + 1;
    }
    
    return stats;
  }

  /**
   * Export questions for analysis
   */
  exportQuestions(format = 'json') {
    const data = {
      questions: this.questionHistory,
      statistics: this.getStatistics(),
      exportDate: new Date().toISOString()
    };
    
    if (format === 'json') {
      return JSON.stringify(data, null, 2);
    } else if (format === 'csv') {
      const headers = ['ID', 'Category', 'Subcategory', 'Question', 'Status', 'Timestamp'];
      const rows = this.questionHistory.map(q => [
        q.id,
        q.category,
        q.subcategory,
        q.question,
        q.status,
        q.timestamp
      ]);
      return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    
    return data;
  }
}

module.exports = CFOQuestionGenerator;