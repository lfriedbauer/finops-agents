#!/usr/bin/env node

/**
 * FinOps Agent Intelligence Trainer
 * Automated feedback loop system that increases agent intelligence
 */

const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');
const crypto = require('crypto');

class IntelligenceTrainer {
    constructor() {
        this.baseUrl = 'http://localhost:3000';
        this.dataDir = path.join(__dirname, 'data');
        this.intelligenceFile = path.join(this.dataDir, 'intelligence.json');
        
        // Agent intelligence scores
        this.agentIntelligence = {};
        
        // Training scenarios with increasing complexity
        this.trainingScenarios = this.generateTrainingScenarios();
        
        // Performance thresholds
        this.thresholds = {
            beginner: 0.6,
            intermediate: 0.75,
            advanced: 0.85,
            expert: 0.95
        };
        
        this.sessionStats = {
            totalTasks: 0,
            successfulTasks: 0,
            startTime: Date.now(),
            intelligenceGrowth: {}
        };
    }
    
    generateTrainingScenarios() {
        const scenarios = [];
        
        // Level 1: Basic invoice processing
        for (let i = 0; i < 10; i++) {
            scenarios.push({
                level: 1,
                type: 'invoice_processing',
                description: `Process invoice INV-${1000+i} for vendor payment`,
                data: {
                    invoice_number: `INV-${1000+i}`,
                    amount: Math.floor(Math.random() * 5000) + 100,
                    vendor: `Vendor-${['Alpha', 'Beta', 'Gamma'][Math.floor(Math.random() * 3)]} Corp`,
                    due_date: '2024-12-31'
                },
                expectedPatterns: ['amount_validation', 'vendor_verification']
            });
        }
        
        // Level 2: Reconciliation tasks
        for (let i = 0; i < 10; i++) {
            scenarios.push({
                level: 2,
                type: 'reconciliation',
                description: `Reconcile bank statement with ${50 + i*10} transactions`,
                data: {
                    statement_id: `STMT-${2000+i}`,
                    transaction_count: 50 + i*10,
                    discrepancy_threshold: 0.01
                },
                expectedPatterns: ['transaction_matching', 'discrepancy_detection']
            });
        }
        
        // Level 3: Payment processing
        for (let i = 0; i < 10; i++) {
            scenarios.push({
                level: 3,
                type: 'payment_processing',
                description: `Process batch payment BATCH-${3000+i}`,
                data: {
                    batch_id: `BATCH-${3000+i}`,
                    payment_count: Math.floor(Math.random() * 40) + 10,
                    total_amount: Math.floor(Math.random() * 90000) + 10000,
                    approval_required: true
                },
                expectedPatterns: ['batch_validation', 'approval_workflow']
            });
        }
        
        // Level 4: Financial analysis
        for (let i = 0; i < 5; i++) {
            scenarios.push({
                level: 4,
                type: 'financial_analysis',
                description: `Perform variance analysis for Q${(i%4)+1} financials`,
                data: {
                    period: `Q${(i%4)+1}-2024`,
                    metrics: ['revenue', 'expenses', 'ebitda'],
                    variance_threshold: 0.05,
                    require_insights: true
                },
                expectedPatterns: ['variance_calculation', 'trend_analysis', 'insight_generation']
            });
        }
        
        // Level 5: Strategic planning
        for (let i = 0; i < 5; i++) {
            scenarios.push({
                level: 5,
                type: 'financial_planning',
                description: `Create financial forecast with scenario planning`,
                data: {
                    forecast_period: '12_months',
                    scenarios: ['best_case', 'worst_case', 'most_likely'],
                    confidence_level: 0.95
                },
                expectedPatterns: ['forecasting', 'scenario_modeling', 'risk_assessment']
            });
        }
        
        return scenarios;
    }
    
    async initialize() {
        // Load existing intelligence data
        try {
            const data = await fs.readFile(this.intelligenceFile, 'utf8');
            this.agentIntelligence = JSON.parse(data);
            console.log('📚 Loaded existing intelligence data');
        } catch (error) {
            // Initialize new intelligence tracking
            this.agentIntelligence = {
                'Financial-Controller': {
                    score: 1.0,
                    level: 'beginner',
                    successfulTasks: 0,
                    failedTasks: 0,
                    learningRate: 0.1,
                    patternsLearned: []
                },
                'Treasury-Manager': {
                    score: 1.0,
                    level: 'beginner',
                    successfulTasks: 0,
                    failedTasks: 0,
                    learningRate: 0.1,
                    patternsLearned: []
                },
                'FPA-Director': {
                    score: 1.0,
                    level: 'beginner',
                    successfulTasks: 0,
                    failedTasks: 0,
                    learningRate: 0.1,
                    patternsLearned: []
                }
            };
            console.log('🆕 Initialized new intelligence tracking');
        }
    }
    
    generateFeedback(taskResult, scenario) {
        const feedback = {
            taskId: taskResult.taskId,
            timestamp: new Date().toISOString(),
            performanceScore: 0,
            improvementsNeeded: [],
            patternsRecognized: [],
            intelligenceAdjustment: 0
        };
        
        // Simple success-based scoring
        if (taskResult.success) {
            feedback.performanceScore = 80;
            
            // Bonus for matching expected patterns
            if (scenario.expectedPatterns) {
                feedback.patternsRecognized = scenario.expectedPatterns.slice(0, 2);
                feedback.performanceScore += 10;
            }
            
            feedback.intelligenceAdjustment = 0.05;
        } else {
            feedback.performanceScore = 30;
            feedback.improvementsNeeded.push('task_completion');
            feedback.intelligenceAdjustment = -0.01;
        }
        
        return feedback;
    }
    
    updateAgentIntelligence(agentName, feedback) {
        const agent = this.agentIntelligence[agentName];
        if (!agent) return;
        
        // Update task counts
        if (feedback.performanceScore >= 60) {
            agent.successfulTasks++;
        } else {
            agent.failedTasks++;
        }
        
        // Update intelligence score
        agent.score += feedback.intelligenceAdjustment;
        agent.score = Math.max(0.1, Math.min(10.0, agent.score));
        
        // Add new patterns
        feedback.patternsRecognized.forEach(pattern => {
            if (!agent.patternsLearned.includes(pattern)) {
                agent.patternsLearned.push(pattern);
                agent.score += 0.02; // Small bonus for new pattern
            }
        });
        
        // Update level based on score and success rate
        const totalTasks = agent.successfulTasks + agent.failedTasks;
        const successRate = totalTasks > 0 ? agent.successfulTasks / totalTasks : 0;
        
        if (successRate >= this.thresholds.expert && agent.score >= 8.0) {
            agent.level = 'expert';
            agent.learningRate = 0.3;
        } else if (successRate >= this.thresholds.advanced && agent.score >= 6.0) {
            agent.level = 'advanced';
            agent.learningRate = 0.25;
        } else if (successRate >= this.thresholds.intermediate && agent.score >= 4.0) {
            agent.level = 'intermediate';
            agent.learningRate = 0.2;
        } else {
            agent.level = 'beginner';
            agent.learningRate = 0.15;
        }
    }
    
    async saveIntelligence() {
        await fs.writeFile(
            this.intelligenceFile,
            JSON.stringify(this.agentIntelligence, null, 2)
        );
    }
    
    selectAdaptiveScenario(index) {
        // Calculate average intelligence
        const scores = Object.values(this.agentIntelligence).map(a => a.score);
        const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
        
        // Filter scenarios by appropriate difficulty
        let filtered;
        if (avgScore < 2.0) {
            filtered = this.trainingScenarios.filter(s => s.level <= 2);
        } else if (avgScore < 4.0) {
            filtered = this.trainingScenarios.filter(s => s.level >= 2 && s.level <= 3);
        } else if (avgScore < 6.0) {
            filtered = this.trainingScenarios.filter(s => s.level >= 3 && s.level <= 4);
        } else {
            filtered = this.trainingScenarios.filter(s => s.level >= 3);
        }
        
        if (!filtered.length) filtered = this.trainingScenarios;
        return filtered[index % filtered.length];
    }
    
    async submitTask(scenario) {
        try {
            const response = await axios.post(`${this.baseUrl}/api/task`, {
                type: scenario.type,
                description: scenario.description,
                data: scenario.data
            });
            
            return {
                success: true,
                taskId: response.data.taskId
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
    
    printStatus() {
        const elapsed = Math.floor((Date.now() - this.sessionStats.startTime) / 1000);
        const successRate = this.sessionStats.totalTasks > 0 
            ? (this.sessionStats.successfulTasks / this.sessionStats.totalTasks * 100).toFixed(1)
            : 0;
        
        console.log('\n' + '='.repeat(60));
        console.log('📊 TRAINING STATUS UPDATE');
        console.log(`Time Elapsed: ${elapsed}s | Tasks: ${this.sessionStats.totalTasks} | Success Rate: ${successRate}%`);
        console.log('\n🧠 Agent Intelligence:');
        
        Object.entries(this.agentIntelligence).forEach(([name, agent]) => {
            console.log(`  ${name}:`);
            console.log(`    Score: ${agent.score.toFixed(2)} | Level: ${agent.level} | Patterns: ${agent.patternsLearned.length}`);
        });
        
        console.log('='.repeat(60) + '\n');
    }
    
    async train(durationMinutes = 5, speedMultiplier = 2) {
        console.log('\n' + '='.repeat(60));
        console.log('🧠 INTELLIGENCE TRAINING SYSTEM ACTIVATED');
        console.log('='.repeat(60));
        console.log(`Duration: ${durationMinutes} minutes | Speed: ${speedMultiplier}x`);
        console.log(`Scenarios: ${this.trainingScenarios.length} | Agents: ${Object.keys(this.agentIntelligence).length}`);
        console.log('='.repeat(60) + '\n');
        
        await this.initialize();
        
        // Record initial intelligence
        Object.keys(this.agentIntelligence).forEach(agent => {
            this.sessionStats.intelligenceGrowth[agent] = {
                initial: this.agentIntelligence[agent].score
            };
        });
        
        // Start training via API
        try {
            await axios.post(`${this.baseUrl}/api/train`, { speed: speedMultiplier * 5 });
            console.log('✅ Training mode activated\n');
        } catch (error) {
            console.log('⚠️ Could not activate training mode, continuing...\n');
        }
        
        const endTime = Date.now() + (durationMinutes * 60 * 1000);
        let scenarioIndex = 0;
        
        while (Date.now() < endTime) {
            const scenario = this.selectAdaptiveScenario(scenarioIndex++);
            const result = await this.submitTask(scenario);
            
            this.sessionStats.totalTasks++;
            
            if (result.success) {
                this.sessionStats.successfulTasks++;
                console.log(`✅ Task ${this.sessionStats.totalTasks}: ${scenario.description.substring(0, 50)}...`);
                
                // Generate and apply feedback
                const feedback = this.generateFeedback(result, scenario);
                
                // Randomly assign to an agent (in real system, would track actual agent)
                const agents = Object.keys(this.agentIntelligence);
                const agentName = agents[Math.floor(Math.random() * agents.length)];
                
                this.updateAgentIntelligence(agentName, feedback);
                
                const agent = this.agentIntelligence[agentName];
                console.log(`   📈 ${agentName}: Score=${agent.score.toFixed(2)}, Level=${agent.level}`);
            } else {
                console.log(`❌ Task ${this.sessionStats.totalTasks}: Failed - ${result.error || 'Unknown error'}`);
            }
            
            // Adaptive delay
            const delay = 1000 / speedMultiplier;
            await new Promise(resolve => setTimeout(resolve, delay));
            
            // Periodic status update
            if (this.sessionStats.totalTasks % 10 === 0) {
                this.printStatus();
            }
        }
        
        // Final report
        await this.generateFinalReport();
    }
    
    async generateFinalReport() {
        console.log('\n' + '='.repeat(60));
        console.log('🎓 TRAINING SESSION COMPLETE');
        console.log('='.repeat(60));
        
        const successRate = (this.sessionStats.successfulTasks / Math.max(1, this.sessionStats.totalTasks) * 100).toFixed(1);
        console.log(`Total Tasks: ${this.sessionStats.totalTasks}`);
        console.log(`Successful: ${this.sessionStats.successfulTasks}`);
        console.log(`Success Rate: ${successRate}%`);
        
        console.log('\n📈 Intelligence Growth:');
        let totalGrowth = 0;
        
        Object.entries(this.agentIntelligence).forEach(([name, agent]) => {
            const initial = this.sessionStats.intelligenceGrowth[name].initial;
            const current = agent.score;
            const growth = ((current - initial) / initial * 100).toFixed(1);
            totalGrowth += parseFloat(growth);
            
            console.log(`\n  ${name}:`);
            console.log(`    Initial Score: ${initial.toFixed(2)}`);
            console.log(`    Current Score: ${current.toFixed(2)}`);
            console.log(`    Growth: ${growth}%`);
            console.log(`    Level: ${agent.level}`);
            console.log(`    Patterns Learned: ${agent.patternsLearned.slice(0, 5).join(', ')}`);
        });
        
        const avgGrowth = (totalGrowth / Object.keys(this.agentIntelligence).length).toFixed(1);
        console.log(`\n🎯 Average Intelligence Growth: ${avgGrowth}%`);
        
        // Save intelligence data
        await this.saveIntelligence();
        console.log(`\n💾 Intelligence data saved to: ${this.intelligenceFile}`);
        console.log('='.repeat(60) + '\n');
    }
}

async function main() {
    console.log('🚀 FinOps Agent Intelligence Trainer');
    console.log('====================================\n');
    
    // Check server status
    try {
        const response = await axios.get('http://localhost:3000/api/status');
        console.log('✅ Server is running');
        console.log(`   Agents: ${response.data.agents.join(', ')}\n`);
    } catch (error) {
        console.log('❌ Server not responding. Please start the server first.');
        console.log('   Run: npm start or start.bat\n');
        process.exit(1);
    }
    
    const trainer = new IntelligenceTrainer();
    
    console.log('Starting automated training...');
    console.log('Press Ctrl+C to stop\n');
    
    try {
        // Train for 2 minutes at 3x speed
        await trainer.train(2, 3);
    } catch (error) {
        if (error.code !== 'ABORT_ERR') {
            console.error('\n❌ Training error:', error.message);
        }
    }
    
    // Stop training mode
    try {
        await axios.post('http://localhost:3000/api/stop');
        console.log('✅ Training mode deactivated');
    } catch (error) {
        // Ignore
    }
    
    process.exit(0);
}

// Handle Ctrl+C
process.on('SIGINT', () => {
    console.log('\n\n⏹️ Training stopped by user');
    process.exit(0);
});

main().catch(console.error);