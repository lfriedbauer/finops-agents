/**
 * Agent Performance Tracker
 * Tracks and analyzes agent performance over time
 */

class AgentPerformanceTracker {
    constructor() {
        this.agentMetrics = new Map();
        this.promptHistory = [];
        this.complexityLevels = {
            1: { name: 'Simple', baseTime: 2, errorRate: 0.05 },
            2: { name: 'Moderate', baseTime: 4, errorRate: 0.10 },
            3: { name: 'Complex', baseTime: 8, errorRate: 0.15 },
            4: { name: 'Expert', baseTime: 15, errorRate: 0.20 },
            5: { name: 'Strategic', baseTime: 30, errorRate: 0.25 }
        };
        this.learningFactors = {
            repetition: 0.95,      // Each repeat reduces time by 5%
            similarity: 0.98,      // Similar prompts reduce time by 2%
            errorCorrection: 1.1,  // Errors increase next attempt time by 10%
            success: 0.99         // Success improves efficiency by 1%
        };
    }

    /**
     * Track agent performance for a prompt
     */
    trackPerformance(agentName, prompt, result) {
        if (!this.agentMetrics.has(agentName)) {
            this.initializeAgent(agentName);
        }

        const agent = this.agentMetrics.get(agentName);
        const complexity = this.calculateComplexity(prompt);
        const performance = {
            promptId: prompt.id,
            timestamp: Date.now(),
            complexity: complexity,
            executionTime: result.executionTime,
            success: result.success,
            quality: this.assessQuality(result),
            errors: result.errors || [],
            learningIndicators: this.identifyLearning(agentName, prompt, result)
        };

        // Update agent metrics
        agent.totalPrompts++;
        agent.complexityHistory.push(complexity);
        agent.performanceHistory.push(performance);
        
        if (result.success) {
            agent.successfulPrompts++;
        } else {
            agent.failedPrompts++;
        }

        // Update complexity-specific metrics
        if (!agent.complexityMetrics[complexity]) {
            agent.complexityMetrics[complexity] = {
                count: 0,
                successes: 0,
                totalTime: 0,
                improvements: []
            };
        }

        const complexityMetric = agent.complexityMetrics[complexity];
        complexityMetric.count++;
        if (result.success) complexityMetric.successes++;
        complexityMetric.totalTime += result.executionTime;

        // Track improvement
        if (complexityMetric.count > 1) {
            const avgTime = complexityMetric.totalTime / complexityMetric.count;
            const improvement = (this.complexityLevels[complexity].baseTime - avgTime) / 
                              this.complexityLevels[complexity].baseTime;
            complexityMetric.improvements.push(improvement);
        }

        // Update learning curve
        this.updateLearningCurve(agentName);

        // Store in history
        this.promptHistory.push({
            agentName,
            prompt,
            performance,
            timestamp: Date.now()
        });

        return performance;
    }

    /**
     * Initialize agent metrics
     */
    initializeAgent(agentName) {
        this.agentMetrics.set(agentName, {
            name: agentName,
            totalPrompts: 0,
            successfulPrompts: 0,
            failedPrompts: 0,
            complexityHistory: [],
            performanceHistory: [],
            complexityMetrics: {},
            learningCurve: [],
            capabilities: {
                maxComplexity: 1,
                averageQuality: 0,
                specializations: []
            }
        });
    }

    /**
     * Calculate prompt complexity
     */
    calculateComplexity(prompt) {
        let complexity = 1;

        // Base complexity from prompt type
        const complexityMap = {
            'simple': 1,
            'moderate': 2,
            'complex': 3,
            'expert': 4,
            'strategic': 5
        };

        if (prompt.complexity) {
            complexity = complexityMap[prompt.complexity] || 1;
        }

        // Adjust based on prompt characteristics
        const promptText = prompt.text || prompt.description || '';
        const factors = {
            length: promptText.length > 200 ? 1 : 0,
            multiStep: promptText.includes('and') || promptText.includes('then') ? 1 : 0,
            analysis: promptText.match(/analyze|assess|evaluate|compare/i) ? 1 : 0,
            prediction: promptText.match(/forecast|predict|project|estimate/i) ? 1 : 0,
            optimization: promptText.match(/optimize|improve|enhance|maximize/i) ? 1 : 0
        };

        const additionalComplexity = Object.values(factors).reduce((sum, val) => sum + val, 0);
        complexity = Math.min(5, complexity + Math.floor(additionalComplexity / 2));

        return complexity;
    }

    /**
     * Assess response quality
     */
    assessQuality(result) {
        if (!result.success) return 0;

        let quality = 0.5; // Base quality for successful response

        // Quality factors
        if (result.response) {
            // Response completeness
            if (result.response.length > 100) quality += 0.1;
            if (result.response.length > 500) quality += 0.1;

            // Structured response
            if (result.response.includes('1.') || result.response.includes('•')) quality += 0.1;

            // Quantitative data
            if (result.response.match(/\$[\d,]+|\d+%|\d+ days/)) quality += 0.15;

            // Actionable recommendations
            if (result.response.match(/recommend|suggest|should|could/i)) quality += 0.05;
        }

        // Time efficiency
        if (result.executionTime < result.expectedTime * 0.8) quality += 0.1;

        return Math.min(1, quality);
    }

    /**
     * Identify learning indicators
     */
    identifyLearning(agentName, prompt, result) {
        const agent = this.agentMetrics.get(agentName);
        const indicators = {
            improving: false,
            patternRecognition: false,
            errorRecovery: false,
            complexityAdaptation: false
        };

        if (agent.performanceHistory.length < 2) return indicators;

        // Check for improvement trends
        const recentPerformance = agent.performanceHistory.slice(-10);
        const olderPerformance = agent.performanceHistory.slice(-20, -10);

        if (olderPerformance.length > 0) {
            const recentAvgTime = recentPerformance.reduce((sum, p) => sum + p.executionTime, 0) / recentPerformance.length;
            const olderAvgTime = olderPerformance.reduce((sum, p) => sum + p.executionTime, 0) / olderPerformance.length;
            
            indicators.improving = recentAvgTime < olderAvgTime;
        }

        // Check for pattern recognition
        const similarPrompts = this.promptHistory.filter(h => 
            h.agentName === agentName && 
            this.calculateSimilarity(h.prompt.text, prompt.text) > 0.7
        );

        if (similarPrompts.length > 2) {
            const times = similarPrompts.map(h => h.performance.executionTime);
            indicators.patternRecognition = times[times.length - 1] < times[0];
        }

        // Check for error recovery
        const lastFailed = agent.performanceHistory.findIndex(p => !p.success);
        if (lastFailed >= 0 && result.success) {
            indicators.errorRecovery = true;
        }

        // Check for complexity adaptation
        const complexityHandled = Math.max(...agent.complexityHistory);
        if (complexityHandled > agent.capabilities.maxComplexity) {
            agent.capabilities.maxComplexity = complexityHandled;
            indicators.complexityAdaptation = true;
        }

        return indicators;
    }

    /**
     * Calculate similarity between two prompts
     */
    calculateSimilarity(text1, text2) {
        const words1 = new Set(text1.toLowerCase().split(/\s+/));
        const words2 = new Set(text2.toLowerCase().split(/\s+/));
        
        const intersection = new Set([...words1].filter(x => words2.has(x)));
        const union = new Set([...words1, ...words2]);
        
        return intersection.size / union.size;
    }

    /**
     * Update learning curve for an agent
     */
    updateLearningCurve(agentName) {
        const agent = this.agentMetrics.get(agentName);
        
        if (agent.performanceHistory.length < 5) return;

        const recentPerformance = agent.performanceHistory.slice(-5);
        
        // Calculate learning metrics
        const avgQuality = recentPerformance.reduce((sum, p) => sum + p.quality, 0) / recentPerformance.length;
        const successRate = recentPerformance.filter(p => p.success).length / recentPerformance.length;
        const avgComplexity = recentPerformance.reduce((sum, p) => sum + p.complexity, 0) / recentPerformance.length;
        
        const learningScore = (avgQuality * 0.4 + successRate * 0.4 + (avgComplexity / 5) * 0.2) * 100;
        
        agent.learningCurve.push({
            timestamp: Date.now(),
            score: learningScore,
            dataPoints: agent.performanceHistory.length
        });

        // Update capabilities
        agent.capabilities.averageQuality = avgQuality;
    }

    /**
     * Get agent readiness for complexity level
     */
    getAgentReadiness(agentName, complexityLevel) {
        const agent = this.agentMetrics.get(agentName);
        if (!agent) return { ready: false, confidence: 0 };

        const complexityMetric = agent.complexityMetrics[complexityLevel];
        if (!complexityMetric || complexityMetric.count < 3) {
            return { 
                ready: false, 
                confidence: 0,
                reason: 'Insufficient experience at this complexity level'
            };
        }

        const successRate = complexityMetric.successes / complexityMetric.count;
        const avgTime = complexityMetric.totalTime / complexityMetric.count;
        const expectedTime = this.complexityLevels[complexityLevel].baseTime;
        const timeEfficiency = Math.min(1, expectedTime / avgTime);

        const confidence = (successRate * 0.6 + timeEfficiency * 0.4) * 100;

        return {
            ready: confidence > 70,
            confidence: confidence,
            successRate: successRate * 100,
            avgTime: avgTime,
            attempts: complexityMetric.count
        };
    }

    /**
     * Get learning report for an agent
     */
    getLearningReport(agentName) {
        const agent = this.agentMetrics.get(agentName);
        if (!agent) return null;

        const report = {
            agentName: agentName,
            totalPrompts: agent.totalPrompts,
            successRate: agent.totalPrompts > 0 ? 
                (agent.successfulPrompts / agent.totalPrompts) * 100 : 0,
            capabilities: agent.capabilities,
            complexityBreakdown: {},
            learningTrend: 'stable',
            recommendations: []
        };

        // Analyze complexity breakdown
        Object.entries(agent.complexityMetrics).forEach(([level, metrics]) => {
            report.complexityBreakdown[level] = {
                level: this.complexityLevels[level].name,
                attempts: metrics.count,
                successRate: (metrics.successes / metrics.count) * 100,
                avgTime: metrics.totalTime / metrics.count,
                improvement: metrics.improvements.length > 0 ?
                    metrics.improvements[metrics.improvements.length - 1] * 100 : 0
            };
        });

        // Determine learning trend
        if (agent.learningCurve.length >= 3) {
            const recent = agent.learningCurve.slice(-3);
            const trend = recent[2].score - recent[0].score;
            
            if (trend > 5) report.learningTrend = 'improving';
            else if (trend < -5) report.learningTrend = 'declining';
            else report.learningTrend = 'stable';
        }

        // Generate recommendations
        if (agent.capabilities.maxComplexity < 3) {
            report.recommendations.push('Gradually increase prompt complexity to expand capabilities');
        }

        if (agent.capabilities.averageQuality < 0.7) {
            report.recommendations.push('Focus on improving response quality through more detailed analysis');
        }

        const failureRate = (agent.failedPrompts / agent.totalPrompts) * 100;
        if (failureRate > 20) {
            report.recommendations.push('Review failed prompts to identify common issues');
        }

        return report;
    }

    /**
     * Get comparative analysis across agents
     */
    getComparativeAnalysis() {
        const analysis = {
            bestPerformers: [],
            specializations: {},
            learningLeaders: [],
            improvementNeeded: []
        };

        // Analyze all agents
        this.agentMetrics.forEach((agent, name) => {
            const successRate = agent.totalPrompts > 0 ?
                (agent.successfulPrompts / agent.totalPrompts) * 100 : 0;

            // Identify best performers
            if (successRate > 85 && agent.totalPrompts > 10) {
                analysis.bestPerformers.push({
                    name: name,
                    successRate: successRate,
                    totalPrompts: agent.totalPrompts
                });
            }

            // Identify specializations
            Object.entries(agent.complexityMetrics).forEach(([level, metrics]) => {
                if (metrics.count > 5 && (metrics.successes / metrics.count) > 0.8) {
                    if (!analysis.specializations[level]) {
                        analysis.specializations[level] = [];
                    }
                    analysis.specializations[level].push(name);
                }
            });

            // Identify learning leaders
            if (agent.learningCurve.length > 0) {
                const latestScore = agent.learningCurve[agent.learningCurve.length - 1].score;
                if (latestScore > 80) {
                    analysis.learningLeaders.push({
                        name: name,
                        score: latestScore
                    });
                }
            }

            // Identify agents needing improvement
            if (successRate < 60 && agent.totalPrompts > 5) {
                analysis.improvementNeeded.push({
                    name: name,
                    successRate: successRate,
                    issues: this.identifyIssues(agent)
                });
            }
        });

        // Sort results
        analysis.bestPerformers.sort((a, b) => b.successRate - a.successRate);
        analysis.learningLeaders.sort((a, b) => b.score - a.score);

        return analysis;
    }

    /**
     * Identify issues for an agent
     */
    identifyIssues(agent) {
        const issues = [];

        // Check for consistent failures at certain complexity levels
        Object.entries(agent.complexityMetrics).forEach(([level, metrics]) => {
            const successRate = metrics.successes / metrics.count;
            if (successRate < 0.5) {
                issues.push(`Struggling with ${this.complexityLevels[level].name} complexity prompts`);
            }
        });

        // Check for timeout issues
        const timeouts = agent.performanceHistory.filter(p => 
            p.executionTime > this.complexityLevels[p.complexity].baseTime * 2
        );
        if (timeouts.length > agent.performanceHistory.length * 0.2) {
            issues.push('Frequent timeout issues');
        }

        // Check for quality issues
        if (agent.capabilities.averageQuality < 0.5) {
            issues.push('Low response quality scores');
        }

        return issues;
    }

    /**
     * Export metrics for analysis
     */
    exportMetrics() {
        const exportData = {
            timestamp: new Date().toISOString(),
            agents: {},
            promptHistory: this.promptHistory.slice(-100), // Last 100 prompts
            summary: this.getComparativeAnalysis()
        };

        this.agentMetrics.forEach((agent, name) => {
            exportData.agents[name] = {
                metrics: {
                    totalPrompts: agent.totalPrompts,
                    successRate: (agent.successfulPrompts / agent.totalPrompts) * 100,
                    capabilities: agent.capabilities
                },
                complexityBreakdown: agent.complexityMetrics,
                learningCurve: agent.learningCurve.slice(-20) // Last 20 points
            };
        });

        return exportData;
    }
}

module.exports = AgentPerformanceTracker;