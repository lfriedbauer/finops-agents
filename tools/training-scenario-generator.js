/**
 * Training Scenario Generator
 * Generates realistic financial scenarios for agent training
 */

class TrainingScenarioGenerator {
    constructor() {
        this.scenarios = {
            // Level 1: Basic Operations
            basic: [
                {
                    category: 'invoice_processing',
                    prompt: 'Process invoice #INV-2024-001 for $5,000 from Vendor ABC, due in 30 days',
                    expectedActions: ['validate_invoice', 'check_budget', 'approve', 'schedule_payment'],
                    difficulty: 1
                },
                {
                    category: 'expense_categorization',
                    prompt: 'Categorize: $250 payment to Office Depot for printer supplies',
                    expectedActions: ['identify_category', 'assign_code', 'update_ledger'],
                    difficulty: 1
                },
                {
                    category: 'payment_scheduling',
                    prompt: 'Schedule payment of $1,200 for rent due on the 1st of next month',
                    expectedActions: ['check_balance', 'schedule_payment', 'confirm_scheduled'],
                    difficulty: 1
                }
            ],
            
            // Level 2: Bookkeeping Tasks
            bookkeeping: [
                {
                    category: 'reconciliation',
                    prompt: 'Reconcile bank statement showing 47 transactions totaling $23,456 with our records showing $23,501',
                    expectedActions: ['match_transactions', 'identify_discrepancy', 'investigate', 'resolve'],
                    difficulty: 2
                },
                {
                    category: 'journal_entry',
                    prompt: 'Create journal entry for depreciation: Equipment worth $50,000, 5-year life, straight-line method',
                    expectedActions: ['calculate_depreciation', 'create_entry', 'post_to_ledger', 'update_schedule'],
                    difficulty: 2
                },
                {
                    category: 'accounts_receivable',
                    prompt: 'Customer XYZ has invoice overdue by 45 days for $8,500. Previous payment history is good. What action?',
                    expectedActions: ['review_history', 'send_reminder', 'calculate_interest', 'update_aging'],
                    difficulty: 2
                }
            ],
            
            // Level 3: Payment Processing
            payment_processing: [
                {
                    category: 'batch_payments',
                    prompt: 'Process end-of-month payroll: 25 employees, total $87,500, including taxes and deductions',
                    expectedActions: ['verify_calculations', 'check_funds', 'process_ach', 'generate_stubs', 'file_taxes'],
                    difficulty: 3
                },
                {
                    category: 'vendor_payment',
                    prompt: 'Vendor requesting early payment for 2% discount on $50,000 invoice. Current cash position is $200,000',
                    expectedActions: ['calculate_discount', 'analyze_cash_impact', 'compare_cost_of_capital', 'decision', 'process'],
                    difficulty: 3
                },
                {
                    category: 'international_payment',
                    prompt: 'Pay €10,000 to European supplier. Current rate 1.08 USD/EUR. Wire fee $45. Need by Friday',
                    expectedActions: ['check_exchange_rate', 'calculate_total', 'verify_swift', 'initiate_wire', 'confirm'],
                    difficulty: 3
                }
            ],
            
            // Level 4: Complex Financial Operations
            complex_operations: [
                {
                    category: 'month_end_close',
                    prompt: 'Perform month-end close: 500+ transactions, 3 unreconciled items, accruals needed for utilities and payroll',
                    expectedActions: ['reconcile_all_accounts', 'post_accruals', 'run_trial_balance', 'review_variances', 'close_books'],
                    difficulty: 4
                },
                {
                    category: 'cash_flow_crisis',
                    prompt: 'Payroll due tomorrow: $95,000 needed. Current balance: $78,000. AP has $45,000 due in 5 days. Line of credit available: $50,000',
                    expectedActions: ['prioritize_payments', 'negotiate_delays', 'draw_credit_line', 'process_payroll', 'update_forecast'],
                    difficulty: 4
                },
                {
                    category: 'audit_preparation',
                    prompt: 'Auditors requesting: Q3 GL detail, bank recs, AR aging, fixed asset schedule, and expense documentation over $1,000',
                    expectedActions: ['gather_documents', 'verify_completeness', 'identify_issues', 'prepare_schedules', 'organize_files'],
                    difficulty: 4
                }
            ],
            
            // Level 5: Strategic Financial Management
            strategic: [
                {
                    category: 'working_capital',
                    prompt: 'DSO is 52 days, DPO is 28 days, inventory turns at 4x. Industry avg: 35/40/6. Optimize working capital',
                    expectedActions: ['analyze_gaps', 'identify_improvements', 'model_impact', 'create_plan', 'implement_changes'],
                    difficulty: 5
                },
                {
                    category: 'cost_allocation',
                    prompt: 'Allocate $2M overhead across 5 departments based on: headcount (30%), revenue (40%), square footage (30%)',
                    expectedActions: ['gather_metrics', 'calculate_weights', 'apply_allocation', 'validate_total', 'document_method'],
                    difficulty: 5
                },
                {
                    category: 'compliance_issue',
                    prompt: 'Discovered $75,000 in misclassified 1099 contractors who should be W2. Q1-Q3 already filed. Year-end approaching',
                    expectedActions: ['assess_liability', 'calculate_penalties', 'file_amendments', 'reclassify_workers', 'update_processes'],
                    difficulty: 5
                }
            ]
        };
        
        this.currentLevel = 1;
        this.trainingHistory = [];
        this.performanceMetrics = new Map();
    }

    /**
     * Generate a training batch with progressive difficulty
     */
    generateTrainingBatch(count = 10, startLevel = 1) {
        const batch = [];
        let currentDifficulty = startLevel;
        
        for (let i = 0; i < count; i++) {
            // Progressive difficulty: 40% current level, 40% review, 20% challenge
            const rand = Math.random();
            let targetDifficulty;
            
            if (rand < 0.4) {
                targetDifficulty = currentDifficulty;
            } else if (rand < 0.8) {
                targetDifficulty = Math.max(1, currentDifficulty - 1);
            } else {
                targetDifficulty = Math.min(5, currentDifficulty + 1);
            }
            
            const scenario = this.getScenarioByDifficulty(targetDifficulty);
            batch.push({
                ...scenario,
                sequence: i + 1,
                targetDifficulty,
                timestamp: new Date().toISOString()
            });
            
            // Gradually increase difficulty
            if (i % 3 === 0 && currentDifficulty < 5) {
                currentDifficulty += 0.25;
            }
        }
        
        return batch;
    }

    /**
     * Get scenario by difficulty level
     */
    getScenarioByDifficulty(difficulty) {
        const level = Math.floor(difficulty);
        const categories = this.getScenarioCategories(level);
        
        if (!categories || categories.length === 0) {
            return this.scenarios.basic[0];
        }
        
        const randomCategory = categories[Math.floor(Math.random() * categories.length)];
        const scenarios = this.scenarios[randomCategory];
        const randomScenario = scenarios[Math.floor(Math.random() * scenarios.length)];
        
        // Add variations to make scenarios unique
        return this.addVariations(randomScenario);
    }

    /**
     * Get scenario categories by level
     */
    getScenarioCategories(level) {
        switch(level) {
            case 1: return ['basic'];
            case 2: return ['basic', 'bookkeeping'];
            case 3: return ['bookkeeping', 'payment_processing'];
            case 4: return ['payment_processing', 'complex_operations'];
            case 5: return ['complex_operations', 'strategic'];
            default: return ['basic'];
        }
    }

    /**
     * Add variations to scenarios to prevent memorization
     */
    addVariations(scenario) {
        const variations = {
            amounts: [100, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000],
            vendors: ['ABC Corp', 'XYZ Ltd', 'Global Supply', 'TechVendor Inc', 'ServicePro'],
            terms: ['Net 30', 'Net 45', 'Net 60', '2/10 Net 30', 'Due on Receipt'],
            customers: ['Customer A', 'Client Beta', 'BigCorp', 'SmallBiz LLC', 'Enterprise Co'],
            periods: ['January', 'Q1', 'Year-End', 'Month-End', 'Mid-Month']
        };
        
        let variedPrompt = scenario.prompt;
        
        // Replace placeholders with random variations
        if (scenario.category.includes('invoice') || scenario.category.includes('payment')) {
            const amount = variations.amounts[Math.floor(Math.random() * variations.amounts.length)];
            variedPrompt = variedPrompt.replace(/\$[\d,]+/, `$${amount.toLocaleString()}`);
        }
        
        if (scenario.category.includes('vendor')) {
            const vendor = variations.vendors[Math.floor(Math.random() * variations.vendors.length)];
            variedPrompt = variedPrompt.replace(/Vendor \w+/, vendor);
        }
        
        return {
            ...scenario,
            prompt: variedPrompt,
            id: `${scenario.category}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        };
    }

    /**
     * Generate a continuous training stream
     */
    *generateContinuousTraining() {
        let sessionCount = 0;
        
        while (true) {
            sessionCount++;
            const difficulty = this.calculateAdaptiveDifficulty();
            const scenario = this.getScenarioByDifficulty(difficulty);
            
            yield {
                ...scenario,
                session: sessionCount,
                adaptiveDifficulty: difficulty,
                timestamp: new Date().toISOString()
            };
            
            // Track history
            this.trainingHistory.push({
                scenarioId: scenario.id,
                difficulty: difficulty,
                timestamp: Date.now()
            });
            
            // Keep history manageable
            if (this.trainingHistory.length > 100) {
                this.trainingHistory.shift();
            }
        }
    }

    /**
     * Calculate adaptive difficulty based on performance
     */
    calculateAdaptiveDifficulty() {
        if (this.trainingHistory.length < 5) {
            return 1;
        }
        
        // Get recent performance
        const recentHistory = this.trainingHistory.slice(-10);
        const avgDifficulty = recentHistory.reduce((sum, h) => sum + h.difficulty, 0) / recentHistory.length;
        
        // Simulate performance (would be actual agent performance in production)
        const performanceScore = Math.random() * 0.4 + 0.6; // 60-100% success
        
        // Adjust difficulty based on performance
        let newDifficulty = avgDifficulty;
        if (performanceScore > 0.85) {
            newDifficulty = Math.min(5, avgDifficulty + 0.25);
        } else if (performanceScore < 0.65) {
            newDifficulty = Math.max(1, avgDifficulty - 0.25);
        }
        
        return newDifficulty;
    }

    /**
     * Get specific training focus areas
     */
    getFocusedTraining(category, count = 5) {
        const focusAreas = {
            'payment_processing': ['batch_payments', 'vendor_payment', 'international_payment'],
            'bookkeeping': ['reconciliation', 'journal_entry', 'accounts_receivable'],
            'compliance': ['audit_preparation', 'compliance_issue'],
            'cash_management': ['cash_flow_crisis', 'working_capital'],
            'month_end': ['month_end_close', 'reconciliation', 'journal_entry']
        };
        
        const scenarios = [];
        const relevantCategories = focusAreas[category] || [category];
        
        for (let i = 0; i < count; i++) {
            for (const scenarioCategory in this.scenarios) {
                const categoryScenarios = this.scenarios[scenarioCategory];
                const matching = categoryScenarios.filter(s => 
                    relevantCategories.includes(s.category)
                );
                
                if (matching.length > 0) {
                    const scenario = matching[Math.floor(Math.random() * matching.length)];
                    scenarios.push(this.addVariations(scenario));
                }
            }
        }
        
        return scenarios.slice(0, count);
    }

    /**
     * Generate real-world crisis scenarios
     */
    generateCrisisScenario() {
        const crises = [
            {
                type: 'cash_crunch',
                prompt: 'URGENT: Payroll processing in 2 hours. Need $125,000. Current balance $95,000. Three customers owe $75,000 (overdue). Credit line has $40,000 available. What\'s your action plan?',
                timeLimit: 120,
                criticalActions: ['assess_options', 'prioritize_actions', 'execute_plan', 'communicate']
            },
            {
                type: 'audit_surprise',
                prompt: 'IRS audit notice received. Requesting all contractor payments and 1099s for last 2 years. You discover 15 contractors were never issued 1099s totaling $340,000. Response due in 10 days.',
                timeLimit: 600,
                criticalActions: ['assess_exposure', 'gather_records', 'calculate_penalties', 'prepare_response']
            },
            {
                type: 'system_failure',
                prompt: 'Accounting system crashed during month-end close. Last backup was 3 days ago. 127 transactions not backed up. Financial reports due to board tomorrow morning.',
                timeLimit: 480,
                criticalActions: ['recover_data', 'reconstruct_transactions', 'complete_close', 'prepare_reports']
            },
            {
                type: 'fraud_detection',
                prompt: 'Bank called: Suspicious wire transfer of $45,000 initiated to unknown overseas account. Not matching any approved vendors. Transfer pending, can be stopped within 30 minutes.',
                timeLimit: 30,
                criticalActions: ['verify_authorization', 'stop_transfer', 'investigate', 'report_incident']
            }
        ];
        
        return crises[Math.floor(Math.random() * crises.length)];
    }

    /**
     * Track and report training effectiveness
     */
    getTrainingReport(agentName) {
        const metrics = this.performanceMetrics.get(agentName) || {
            totalScenarios: 0,
            successRate: 0,
            avgResponseTime: 0,
            difficultyProgression: [],
            strongAreas: [],
            weakAreas: []
        };
        
        return {
            agent: agentName,
            trainingSummary: {
                scenariosCompleted: metrics.totalScenarios,
                currentDifficulty: this.currentLevel,
                overallSuccess: `${(metrics.successRate * 100).toFixed(1)}%`,
                avgResponseTime: `${metrics.avgResponseTime.toFixed(1)}s`
            },
            strengths: metrics.strongAreas,
            areasForImprovement: metrics.weakAreas,
            recommendation: this.getTrainingRecommendation(metrics)
        };
    }

    /**
     * Get training recommendation based on performance
     */
    getTrainingRecommendation(metrics) {
        if (metrics.successRate > 0.9) {
            return 'Ready for more complex scenarios. Increase difficulty level.';
        } else if (metrics.successRate > 0.75) {
            return 'Performing well. Continue with current difficulty and introduce occasional challenges.';
        } else if (metrics.successRate > 0.6) {
            return 'Needs more practice at current level. Focus on weak areas.';
        } else {
            return 'Struggling with current complexity. Reduce difficulty and focus on fundamentals.';
        }
    }
}

module.exports = TrainingScenarioGenerator;