/**
 * Multi-LLM Validation Server
 * Queries multiple LLMs to generate and validate financial prompts
 * Reduces hallucination through cross-validation
 */

const express = require('express');
const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');
const cors = require('cors');
require('dotenv').config(); // Load environment variables from .env file

class MultiLLMValidator {
  constructor() {
    this.app = express();
    this.app.use(cors()); // Enable CORS for dashboard
    this.app.use(express.json());
    this.port = process.env.PORT || 3001;
    
    // LLM configurations
    this.llmClients = {
      openai: {
        apiKey: process.env.OPENAI_API_KEY,
        baseUrl: 'https://api.openai.com/v1',
        model: 'gpt-4-turbo',
        name: 'OpenAI GPT-4 Turbo'
      },
      anthropic: {
        apiKey: process.env.ANTHROPIC_API_KEY,
        baseUrl: 'https://api.anthropic.com/v1',
        model: 'claude-3-5-sonnet-20241022',
        name: 'Claude 3.5 Sonnet'
      },
      google: {
        apiKey: process.env.GOOGLE_API_KEY,
        baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
        model: 'gemini-1.5-pro-latest',
        name: 'Google Gemini Pro 1.5'
      },
      perplexity: {
        apiKey: process.env.PERPLEXITY_API_KEY,
        baseUrl: 'https://api.perplexity.ai',
        model: 'llama-3.1-sonar-large-128k-online',
        name: 'Perplexity Sonar'
      },
      grok: {
        apiKey: process.env.XAI_API_KEY,
        baseUrl: 'https://api.x.ai/v1',
        model: 'grok-2',
        name: 'Grok 2'
      }
    };
    
    // Validation metrics
    this.metrics = {
      totalQueries: 0,
      llmResponses: {},
      consensusRate: 0,
      hallucinationDetected: 0,
      validationScores: []
    };
    
    this.setupRoutes();
  }

  setupRoutes() {
    // Generate prompts from CFO question
    this.app.post('/generate-prompts', async (req, res) => {
      const { question, context, requirements } = req.body;
      
      try {
        const prompts = await this.generatePromptsFromQuestion(question, context, requirements);
        res.json({ success: true, prompts });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // Validate prompts across LLMs
    this.app.post('/validate-prompts', async (req, res) => {
      const { prompts } = req.body;
      
      try {
        const validation = await this.validatePrompts(prompts);
        res.json({ success: true, validation });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // Get consensus prompt
    this.app.post('/get-consensus', async (req, res) => {
      const { llmResponses } = req.body;
      
      try {
        const consensus = await this.buildConsensusPrompt(llmResponses);
        res.json({ success: true, consensus });
      } catch (error) {
        res.status(500).json({ success: false, error: error.message });
      }
    });

    // Get metrics
    this.app.get('/metrics', (req, res) => {
      res.json(this.metrics);
    });

    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ status: 'healthy', llms: Object.keys(this.llmClients) });
    });
  }

  /**
   * Generate prompts from CFO question using all LLMs
   */
  async generatePromptsFromQuestion(question, context, requirements) {
    const systemPrompt = `You are a Financial Operations Expert helping to create test prompts for financial AI agents.
    
Your task is to transform a CFO's strategic question into specific, actionable prompts that can test financial agents' capabilities.

Context: ${context || 'General financial operations'}
Requirements: ${requirements || 'Standard financial accuracy and compliance'}

Generate 3-5 specific test prompts that:
1. Are actionable and measurable
2. Include realistic financial data
3. Test different aspects of the question
4. Include success criteria
5. Vary in complexity

Format each prompt as JSON with:
- title: Brief description
- prompt: The actual prompt text
- expectedCapabilities: What agent abilities this tests
- successCriteria: How to measure success
- complexity: low/medium/high/critical
- financialImpact: Estimated $ impact or risk level`;

    const userPrompt = `CFO Question: "${question}"
    
Generate specific test prompts for financial agents based on this strategic question.`;

    const llmResponses = {};
    const promises = [];

    // Query each LLM
    for (const [llmKey, config] of Object.entries(this.llmClients)) {
      promises.push(
        this.queryLLM(llmKey, config, systemPrompt, userPrompt)
          .then(response => {
            llmResponses[llmKey] = response;
          })
          .catch(error => {
            console.error(`Error querying ${llmKey}:`, error);
            llmResponses[llmKey] = { error: error.message };
          })
      );
    }

    await Promise.allSettled(promises);
    
    // Parse and combine responses
    const allPrompts = [];
    for (const [llm, response] of Object.entries(llmResponses)) {
      if (!response.error) {
        try {
          const prompts = this.parsePromptResponse(response, llm);
          allPrompts.push(...prompts);
        } catch (e) {
          console.error(`Error parsing ${llm} response:`, e);
        }
      }
    }

    // Deduplicate and score prompts
    const uniquePrompts = this.deduplicatePrompts(allPrompts);
    const scoredPrompts = this.scorePrompts(uniquePrompts);
    
    this.metrics.totalQueries++;
    
    return {
      question,
      llmResponses: Object.keys(llmResponses).map(llm => ({
        llm,
        success: !llmResponses[llm].error,
        promptCount: llmResponses[llm].prompts?.length || 0
      })),
      prompts: scoredPrompts,
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Query individual LLM
   */
  async queryLLM(llmKey, config, systemPrompt, userPrompt) {
    // Implementation varies by LLM API
    // This is a simplified example
    
    let response;
    
    switch(llmKey) {
      case 'openai':
        response = await this.queryOpenAI(config, systemPrompt, userPrompt);
        break;
      case 'anthropic':
        response = await this.queryAnthropic(config, systemPrompt, userPrompt);
        break;
      case 'google':
        response = await this.queryGoogle(config, systemPrompt, userPrompt);
        break;
      case 'perplexity':
        response = await this.queryPerplexity(config, systemPrompt, userPrompt);
        break;
      case 'grok':
        response = await this.queryGrok(config, systemPrompt, userPrompt);
        break;
      default:
        throw new Error(`Unknown LLM: ${llmKey}`);
    }
    
    return response;
  }

  /**
   * OpenAI API query
   */
  async queryOpenAI(config, systemPrompt, userPrompt) {
    const response = await axios.post(
      `${config.baseUrl}/chat/completions`,
      {
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return {
      llm: 'openai',
      model: config.model,
      content: response.data.choices[0].message.content,
      usage: response.data.usage
    };
  }

  /**
   * Anthropic API query
   */
  async queryAnthropic(config, systemPrompt, userPrompt) {
    const response = await axios.post(
      `${config.baseUrl}/messages`,
      {
        model: config.model,
        system: systemPrompt,
        messages: [
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 2000
      },
      {
        headers: {
          'x-api-key': config.apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json'
        }
      }
    );
    
    return {
      llm: 'anthropic',
      model: config.model,
      content: response.data.content[0].text,
      usage: response.data.usage
    };
  }

  /**
   * Google Gemini API query
   */
  async queryGoogle(config, systemPrompt, userPrompt) {
    const response = await axios.post(
      `${config.baseUrl}/models/${config.model}:generateContent?key=${config.apiKey}`,
      {
        contents: [{
          parts: [{
            text: `${systemPrompt}\n\n${userPrompt}`
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048,
          topP: 0.8,
          topK: 10
        }
      }
    );
    
    return {
      llm: 'google',
      model: config.model,
      content: response.data.candidates[0].content.parts[0].text
    };
  }

  /**
   * Perplexity API query
   */
  async queryPerplexity(config, systemPrompt, userPrompt) {
    const response = await axios.post(
      `${config.baseUrl}/chat/completions`,
      {
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return {
      llm: 'perplexity',
      model: config.model,
      content: response.data.choices[0].message.content
    };
  }

  /**
   * Grok API query
   */
  async queryGrok(config, systemPrompt, userPrompt) {
    const response = await axios.post(
      `${config.baseUrl}/chat/completions`,
      {
        model: config.model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      },
      {
        headers: {
          'Authorization': `Bearer ${config.apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );
    
    return {
      llm: 'grok',
      model: config.model,
      content: response.data.choices[0].message.content
    };
  }

  /**
   * Parse prompt response from LLM
   */
  parsePromptResponse(response, llm) {
    const prompts = [];
    const content = response.content;
    
    // Try to extract JSON blocks
    const jsonMatches = content.match(/\{[\s\S]*?\}/g);
    
    if (jsonMatches) {
      for (const match of jsonMatches) {
        try {
          const prompt = JSON.parse(match);
          prompt.source = llm;
          prompt.generatedAt = new Date().toISOString();
          prompts.push(prompt);
        } catch (e) {
          // Try to extract structured data even if JSON is malformed
          const structured = this.extractStructuredData(match);
          if (structured) {
            structured.source = llm;
            prompts.push(structured);
          }
        }
      }
    }
    
    return prompts;
  }

  /**
   * Extract structured data from malformed JSON
   */
  extractStructuredData(text) {
    // Fallback parser for non-JSON responses
    const prompt = {
      title: this.extractField(text, 'title'),
      prompt: this.extractField(text, 'prompt'),
      expectedCapabilities: this.extractField(text, 'expectedCapabilities'),
      successCriteria: this.extractField(text, 'successCriteria'),
      complexity: this.extractField(text, 'complexity'),
      financialImpact: this.extractField(text, 'financialImpact')
    };
    
    if (prompt.title && prompt.prompt) {
      return prompt;
    }
    
    return null;
  }

  /**
   * Extract field from text
   */
  extractField(text, field) {
    const regex = new RegExp(`"?${field}"?\\s*:\\s*"?([^",}]+)"?`, 'i');
    const match = text.match(regex);
    return match ? match[1].trim() : null;
  }

  /**
   * Deduplicate similar prompts
   */
  deduplicatePrompts(prompts) {
    const unique = [];
    const seen = new Set();
    
    for (const prompt of prompts) {
      // Create a simple hash for comparison
      const hash = `${prompt.title}-${prompt.complexity}`.toLowerCase();
      
      if (!seen.has(hash)) {
        seen.add(hash);
        unique.push(prompt);
      } else {
        // Merge sources if duplicate
        const existing = unique.find(p => 
          `${p.title}-${p.complexity}`.toLowerCase() === hash
        );
        if (existing) {
          existing.sources = existing.sources || [existing.source];
          existing.sources.push(prompt.source);
        }
      }
    }
    
    return unique;
  }

  /**
   * Score prompts based on consensus and quality
   */
  scorePrompts(prompts) {
    return prompts.map(prompt => {
      let score = 0;
      
      // Score based on number of LLMs that generated similar prompt
      const sourceCount = (prompt.sources || [prompt.source]).length;
      score += sourceCount * 20; // Max 100 if all 5 LLMs agree
      
      // Score based on completeness
      if (prompt.expectedCapabilities) score += 10;
      if (prompt.successCriteria) score += 10;
      if (prompt.financialImpact) score += 10;
      
      // Score based on complexity appropriateness
      if (['low', 'medium', 'high', 'critical'].includes(prompt.complexity)) {
        score += 10;
      }
      
      prompt.validationScore = Math.min(score, 100);
      prompt.consensusLevel = sourceCount >= 3 ? 'high' : sourceCount >= 2 ? 'medium' : 'low';
      
      return prompt;
    }).sort((a, b) => b.validationScore - a.validationScore);
  }

  /**
   * Validate prompts by testing with all LLMs
   */
  async validatePrompts(prompts) {
    const validationResults = [];
    
    for (const prompt of prompts) {
      const validation = {
        prompt: prompt.prompt,
        title: prompt.title,
        responses: {},
        consensus: null,
        hallucinationRisk: null,
        recommendations: []
      };
      
      // Test prompt with each LLM
      const testPrompt = `Analyze this financial scenario and provide a response:
      
${prompt.prompt}

Provide a structured response with:
1. Interpretation of the scenario
2. Key financial metrics to consider
3. Recommended actions
4. Risk factors
5. Compliance considerations`;

      for (const [llm, config] of Object.entries(this.llmClients)) {
        try {
          const response = await this.queryLLM(llm, config, 
            'You are a financial operations expert. Provide accurate, detailed analysis.',
            testPrompt
          );
          validation.responses[llm] = response.content;
        } catch (error) {
          validation.responses[llm] = { error: error.message };
        }
      }
      
      // Analyze responses for consensus
      validation.consensus = this.analyzeConsensus(validation.responses);
      validation.hallucinationRisk = this.detectHallucination(validation.responses);
      
      validationResults.push(validation);
    }
    
    return validationResults;
  }

  /**
   * Analyze consensus among LLM responses
   */
  analyzeConsensus(responses) {
    const validResponses = Object.values(responses).filter(r => !r.error);
    
    if (validResponses.length < 2) {
      return { level: 'insufficient', score: 0 };
    }
    
    // Extract key metrics and recommendations from each response
    const extractedData = validResponses.map(response => {
      return {
        metrics: this.extractMetrics(response),
        actions: this.extractActions(response),
        risks: this.extractRisks(response)
      };
    });
    
    // Calculate similarity scores
    let consensusScore = 0;
    let comparisons = 0;
    
    for (let i = 0; i < extractedData.length - 1; i++) {
      for (let j = i + 1; j < extractedData.length; j++) {
        consensusScore += this.calculateSimilarity(extractedData[i], extractedData[j]);
        comparisons++;
      }
    }
    
    const averageConsensus = comparisons > 0 ? consensusScore / comparisons : 0;
    
    return {
      level: averageConsensus > 0.7 ? 'high' : averageConsensus > 0.4 ? 'medium' : 'low',
      score: averageConsensus,
      details: extractedData
    };
  }

  /**
   * Detect potential hallucinations
   */
  detectHallucination(responses) {
    const validResponses = Object.entries(responses).filter(([_, r]) => !r.error);
    
    const hallucinations = [];
    
    for (const [llm, response] of validResponses) {
      // Check for unrealistic numbers
      const numbers = response.match(/\$[\d,]+(\.\d{2})?|\d+%/g) || [];
      for (const num of numbers) {
        const value = parseFloat(num.replace(/[$,%]/g, '').replace(/,/g, ''));
        if (value > 1000000000000) { // Trillion dollar threshold
          hallucinations.push({
            llm,
            type: 'unrealistic_number',
            value: num
          });
        }
      }
      
      // Check for impossible dates
      const dates = response.match(/\d{4}-\d{2}-\d{2}/g) || [];
      for (const date of dates) {
        const d = new Date(date);
        if (d > new Date('2030-01-01') || d < new Date('1990-01-01')) {
          hallucinations.push({
            llm,
            type: 'impossible_date',
            value: date
          });
        }
      }
    }
    
    return {
      detected: hallucinations.length > 0,
      count: hallucinations.length,
      details: hallucinations
    };
  }

  /**
   * Extract metrics from response
   */
  extractMetrics(response) {
    const metrics = [];
    const metricPatterns = [
      /ROI[:\s]+(\d+\.?\d*)%/i,
      /margin[:\s]+(\d+\.?\d*)%/i,
      /cost[:\s]+\$?([\d,]+\.?\d*)/i,
      /revenue[:\s]+\$?([\d,]+\.?\d*)/i
    ];
    
    for (const pattern of metricPatterns) {
      const match = response.match(pattern);
      if (match) {
        metrics.push(match[0]);
      }
    }
    
    return metrics;
  }

  /**
   * Extract recommended actions
   */
  extractActions(response) {
    const actions = [];
    const actionKeywords = ['recommend', 'suggest', 'should', 'must', 'need to', 'action'];
    
    const sentences = response.split(/[.!?]/);
    for (const sentence of sentences) {
      if (actionKeywords.some(keyword => sentence.toLowerCase().includes(keyword))) {
        actions.push(sentence.trim());
      }
    }
    
    return actions;
  }

  /**
   * Extract risk factors
   */
  extractRisks(response) {
    const risks = [];
    const riskKeywords = ['risk', 'threat', 'concern', 'warning', 'caution', 'danger'];
    
    const sentences = response.split(/[.!?]/);
    for (const sentence of sentences) {
      if (riskKeywords.some(keyword => sentence.toLowerCase().includes(keyword))) {
        risks.push(sentence.trim());
      }
    }
    
    return risks;
  }

  /**
   * Calculate similarity between two extracted datasets
   */
  calculateSimilarity(data1, data2) {
    let similarity = 0;
    let comparisons = 0;
    
    // Compare metrics
    const commonMetrics = data1.metrics.filter(m => 
      data2.metrics.some(m2 => this.fuzzyMatch(m, m2))
    );
    similarity += commonMetrics.length / Math.max(data1.metrics.length, data2.metrics.length, 1);
    comparisons++;
    
    // Compare actions
    const commonActions = data1.actions.filter(a => 
      data2.actions.some(a2 => this.fuzzyMatch(a, a2))
    );
    similarity += commonActions.length / Math.max(data1.actions.length, data2.actions.length, 1);
    comparisons++;
    
    // Compare risks
    const commonRisks = data1.risks.filter(r => 
      data2.risks.some(r2 => this.fuzzyMatch(r, r2))
    );
    similarity += commonRisks.length / Math.max(data1.risks.length, data2.risks.length, 1);
    comparisons++;
    
    return comparisons > 0 ? similarity / comparisons : 0;
  }

  /**
   * Fuzzy string matching
   */
  fuzzyMatch(str1, str2, threshold = 0.7) {
    const s1 = str1.toLowerCase();
    const s2 = str2.toLowerCase();
    
    // Simple word overlap calculation
    const words1 = s1.split(/\s+/);
    const words2 = s2.split(/\s+/);
    
    const commonWords = words1.filter(w => words2.includes(w));
    const similarity = (commonWords.length * 2) / (words1.length + words2.length);
    
    return similarity >= threshold;
  }

  /**
   * Build consensus prompt from multiple LLM responses
   */
  async buildConsensusPrompt(llmResponses) {
    const consensusElements = {
      title: null,
      prompt: null,
      expectedCapabilities: [],
      successCriteria: [],
      complexity: null,
      financialImpact: null
    };
    
    // Extract common elements
    const allTitles = [];
    const allPrompts = [];
    const allCapabilities = [];
    const allCriteria = [];
    const allComplexities = [];
    const allImpacts = [];
    
    for (const response of Object.values(llmResponses)) {
      if (response.title) allTitles.push(response.title);
      if (response.prompt) allPrompts.push(response.prompt);
      if (response.expectedCapabilities) allCapabilities.push(...response.expectedCapabilities);
      if (response.successCriteria) allCriteria.push(...response.successCriteria);
      if (response.complexity) allComplexities.push(response.complexity);
      if (response.financialImpact) allImpacts.push(response.financialImpact);
    }
    
    // Build consensus
    consensusElements.title = this.getMostCommon(allTitles) || allTitles[0];
    consensusElements.prompt = this.combinePrompts(allPrompts);
    consensusElements.expectedCapabilities = [...new Set(allCapabilities)];
    consensusElements.successCriteria = [...new Set(allCriteria)];
    consensusElements.complexity = this.getMostCommon(allComplexities);
    consensusElements.financialImpact = this.averageImpact(allImpacts);
    
    return consensusElements;
  }

  /**
   * Get most common element
   */
  getMostCommon(array) {
    if (!array || array.length === 0) return null;
    
    const counts = {};
    for (const item of array) {
      counts[item] = (counts[item] || 0) + 1;
    }
    
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  }

  /**
   * Combine multiple prompts into consensus
   */
  combinePrompts(prompts) {
    if (!prompts || prompts.length === 0) return '';
    if (prompts.length === 1) return prompts[0];
    
    // Find common elements
    const commonPhrases = [];
    const firstPrompt = prompts[0];
    const words = firstPrompt.split(/\s+/);
    
    for (let i = 0; i < words.length; i++) {
      let phrase = words[i];
      let j = i + 1;
      
      while (j < words.length && 
             prompts.every(p => p.includes(phrase + ' ' + words[j]))) {
        phrase += ' ' + words[j];
        j++;
      }
      
      if (phrase.split(' ').length > 2) {
        commonPhrases.push(phrase);
        i = j - 1;
      }
    }
    
    // Build consensus prompt from common elements
    return commonPhrases.join(' ... ') || prompts[0];
  }

  /**
   * Calculate average financial impact
   */
  averageImpact(impacts) {
    if (!impacts || impacts.length === 0) return null;
    
    const numbers = impacts.map(impact => {
      const match = impact.match(/\$?([\d,]+)/);
      return match ? parseFloat(match[1].replace(/,/g, '')) : 0;
    }).filter(n => n > 0);
    
    if (numbers.length === 0) return impacts[0];
    
    const average = numbers.reduce((sum, n) => sum + n, 0) / numbers.length;
    return `$${average.toLocaleString()}`;
  }

  /**
   * Start server
   */
  start() {
    this.app.listen(this.port, () => {
      console.log('\n╔══════════════════════════════════════════════════════╗');
      console.log('║     Multi-LLM Validator Server Started              ║');
      console.log('╚══════════════════════════════════════════════════════╝\n');
      console.log(`Server URL: http://localhost:${this.port}`);
      console.log(`Health Check: http://localhost:${this.port}/health`);
      console.log(`Metrics: http://localhost:${this.port}/metrics\n`);
      
      // Check which API keys are configured
      console.log('API Key Status:');
      console.log('─'.repeat(40));
      const keyStatus = {
        'OpenAI': !!process.env.OPENAI_API_KEY,
        'Anthropic': !!process.env.ANTHROPIC_API_KEY,
        'Google': !!process.env.GOOGLE_API_KEY,
        'Perplexity': !!process.env.PERPLEXITY_API_KEY,
        'Grok (X.AI)': !!process.env.XAI_API_KEY
      };
      
      Object.entries(keyStatus).forEach(([llm, hasKey]) => {
        const status = hasKey ? '✅ Configured' : '⚠️  Not configured';
        console.log(`  ${llm.padEnd(15)} ${status}`);
      });
      
      const configuredCount = Object.values(keyStatus).filter(v => v).length;
      console.log('─'.repeat(40));
      console.log(`\n${configuredCount}/5 LLMs configured`);
      
      if (configuredCount === 0) {
        console.log('\n⚠️  Warning: No API keys configured.');
        console.log('The server will run with mock responses only.');
        console.log('To enable real LLM queries, add API keys to your .env file.');
      } else if (configuredCount < 3) {
        console.log('\n⚠️  Note: Less than 3 LLMs configured.');
        console.log('Consensus validation will be limited.');
      } else {
        console.log('\n✅ Ready for multi-LLM validation!');
      }
      
      console.log('\nPress Ctrl+C to stop the server\n');
    });
  }
}

// Start server
const server = new MultiLLMValidator();
server.start();

module.exports = MultiLLMValidator;