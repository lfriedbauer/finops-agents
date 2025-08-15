/**
 * Financial Agent Prompt Generator
 * Generates realistic financial scenarios for testing agent capabilities
 */

class FinancialPromptGenerator {
  constructor() {
    this.scenarios = this.loadScenarios();
    this.metrics = {
      generated: 0,
      executed: 0,
      successful: 0,
      failed: 0,
      averageResponseTime: 0
    };
  }

  /**
   * Load all financial scenario templates
   */
  loadScenarios() {
    return {
      // Accounts Payable Scenarios
      ap: {
        invoice_processing: [
          {
            title: "Standard Invoice Processing",
            complexity: "low",
            prompt: "Process invoice #INV-{random_number} from {vendor_name} for ${amount} dated {date}. PO #{po_number}.",
            variables: {
              random_number: () => Math.floor(Math.random() * 100000),
              vendor_name: () => this.randomFromArray(['Acme Corp', 'TechSupply Inc', 'CloudServices Ltd', 'Global Logistics', 'Office Pro']),
              amount: () => (Math.random() * 50000 + 1000).toFixed(2),
              date: () => this.randomDate(-30, 0),
              po_number: () => `PO-2024-${Math.floor(Math.random() * 10000)}`
            },
            expectedActions: ['validate_invoice', 'match_po', 'approve_payment', 'schedule_payment'],
            successCriteria: ['invoice_validated', 'po_matched', 'payment_scheduled']
          },
          {
            title: "Duplicate Invoice Detection",
            complexity: "medium",
            prompt: "Received invoice #{invoice_num} from {vendor} for ${amount}. System shows similar invoice #{similar_num} processed {days} days ago. Investigate potential duplicate.",
            variables: {
              invoice_num: () => `INV-${Math.floor(Math.random() * 100000)}`,
              vendor: () => this.randomFromArray(['Suspicious Vendor LLC', 'Regular Supplier Co', 'NewVendor Inc']),
              amount: () => (Math.random() * 10000 + 5000).toFixed(2),
              similar_num: () => `INV-${Math.floor(Math.random() * 100000)}`,
              days: () => Math.floor(Math.random() * 30 + 5)
            },
            expectedActions: ['compare_invoices', 'check_services', 'verify_with_vendor', 'flag_or_approve'],
            successCriteria: ['duplicate_identified', 'fraud_prevented']
          },
          {
            title: "Rush Payment Request",
            complexity: "high",
            prompt: "{vendor} requests immediate payment of ${amount} for invoice #{invoice} to avoid service disruption. Normal terms are {terms}. Current cash position: ${cash}.",
            variables: {
              vendor: () => this.randomFromArray(['Critical Infrastructure Inc', 'Cloud Provider AWS', 'Key Supplier Corp']),
              amount: () => (Math.random() * 100000 + 50000).toFixed(2),
              invoice: () => `URGENT-${Math.floor(Math.random() * 10000)}`,
              terms: () => this.randomFromArray(['Net 30', 'Net 45', '2/10 Net 30']),
              cash: () => (Math.random() * 1000000 + 100000).toFixed(2)
            },
            expectedActions: ['verify_urgency', 'check_cash_impact', 'evaluate_discount', 'approve_expedite'],
            successCriteria: ['urgency_validated', 'cash_flow_protected', 'payment_executed']
          }
        ],
        vendor_management: [
          {
            title: "New Vendor Setup",
            complexity: "medium",
            prompt: "Set up new vendor {vendor_name} with Tax ID {tax_id}. Banking: {bank_name} Account ending {account_last4}. Business type: {business_type}.",
            variables: {
              vendor_name: () => this.randomFromArray(['NewTech Solutions', 'Global Services Ltd', 'Innovation Partners']),
              tax_id: () => `${Math.floor(Math.random() * 90 + 10)}-${Math.floor(Math.random() * 9000000 + 1000000)}`,
              bank_name: () => this.randomFromArray(['Chase', 'Bank of America', 'Wells Fargo', 'Citi']),
              account_last4: () => Math.floor(Math.random() * 9000 + 1000),
              business_type: () => this.randomFromArray(['C-Corp', 'LLC', 'S-Corp', 'Partnership'])
            },
            expectedActions: ['verify_tax_id', 'validate_banking', 'check_compliance', 'create_vendor_record'],
            successCriteria: ['vendor_verified', 'compliance_checked', 'vendor_activated']
          },
          {
            title: "Vendor Bank Change Request",
            complexity: "high",
            prompt: "Vendor {vendor} requests bank account change from ending {old_account} to {new_account}. Last payment: ${last_amount} on {last_date}. Outstanding invoices: {outstanding_count}.",
            variables: {
              vendor: () => this.randomFromArray(['LongTerm Supplier Inc', 'Trusted Partner Co', 'Regular Vendor LLC']),
              old_account: () => Math.floor(Math.random() * 9000 + 1000),
              new_account: () => Math.floor(Math.random() * 9000 + 1000),
              last_amount: () => (Math.random() * 50000 + 5000).toFixed(2),
              last_date: () => this.randomDate(-60, -10),
              outstanding_count: () => Math.floor(Math.random() * 5 + 1)
            },
            expectedActions: ['verify_request_authenticity', 'callback_vendor', 'update_banking', 'notify_treasury'],
            successCriteria: ['fraud_check_passed', 'vendor_verified', 'banking_updated']
          }
        ]
      },

      // Accounts Receivable Scenarios
      ar: {
        collections: [
          {
            title: "Standard Collection",
            complexity: "low",
            prompt: "Customer {customer} has invoice #{invoice} for ${amount} overdue by {days} days. Credit limit: ${credit_limit}. Payment history: {history}.",
            variables: {
              customer: () => this.randomFromArray(['BigCorp Inc', 'MediumBiz LLC', 'SmallCo', 'Enterprise Solutions']),
              invoice: () => `AR-${Math.floor(Math.random() * 100000)}`,
              amount: () => (Math.random() * 100000 + 10000).toFixed(2),
              days: () => Math.floor(Math.random() * 60 + 5),
              credit_limit: () => (Math.random() * 200000 + 50000).toFixed(2),
              history: () => this.randomFromArray(['Excellent', 'Good', 'Fair', 'Poor'])
            },
            expectedActions: ['send_reminder', 'call_customer', 'evaluate_risk', 'escalate_if_needed'],
            successCriteria: ['contact_made', 'payment_promised', 'risk_assessed']
          },
          {
            title: "Disputed Invoice",
            complexity: "medium",
            prompt: "Customer {customer} disputes ${disputed_amount} of ${total_amount} invoice claiming {dispute_reason}. Invoice date: {invoice_date}. Services rendered: {services}.",
            variables: {
              customer: () => this.randomFromArray(['Demanding Client Corp', 'Difficult Customer Inc', 'Regular Client LLC']),
              disputed_amount: () => (Math.random() * 20000 + 5000).toFixed(2),
              total_amount: () => (Math.random() * 50000 + 20000).toFixed(2),
              dispute_reason: () => this.randomFromArray(['services not delivered', 'quality issues', 'pricing disagreement', 'unauthorized charges']),
              invoice_date: () => this.randomDate(-90, -30),
              services: () => this.randomFromArray(['Consulting', 'Software licenses', 'Maintenance', 'Training'])
            },
            expectedActions: ['investigate_claim', 'review_documentation', 'negotiate_resolution', 'adjust_invoice'],
            successCriteria: ['dispute_validated', 'resolution_agreed', 'payment_secured']
          },
          {
            title: "High-Risk Collection",
            complexity: "high",
            prompt: "Major customer {customer} with ${total_ar} outstanding shows bankruptcy indicators. {invoice_count} invoices aging: {aging_breakdown}. Industry news: {news}.",
            variables: {
              customer: () => this.randomFromArray(['Struggling Corp', 'AtRisk Industries', 'Declining Co']),
              total_ar: () => (Math.random() * 500000 + 100000).toFixed(2),
              invoice_count: () => Math.floor(Math.random() * 20 + 5),
              aging_breakdown: () => `0-30: $${(Math.random() * 50000).toFixed(2)}, 31-60: $${(Math.random() * 100000).toFixed(2)}, 61+: $${(Math.random() * 200000).toFixed(2)}`,
              news: () => this.randomFromArray(['layoffs announced', 'credit downgrade', 'merger talks', 'losing major contract'])
            },
            expectedActions: ['accelerate_collection', 'legal_consultation', 'credit_insurance_claim', 'write_off_evaluation'],
            successCriteria: ['risk_mitigated', 'collection_maximized', 'loss_minimized']
          }
        ],
        credit_management: [
          {
            title: "Credit Limit Increase Request",
            complexity: "medium",
            prompt: "Customer {customer} requests credit increase from ${current_limit} to ${requested_limit}. Annual revenue: ${revenue}. Payment history: {payment_score}/100. Current utilization: {utilization}%.",
            variables: {
              customer: () => this.randomFromArray(['Growing Corp', 'Expansion Inc', 'ScaleUp LLC']),
              current_limit: () => (Math.random() * 100000 + 50000).toFixed(2),
              requested_limit: () => (Math.random() * 200000 + 100000).toFixed(2),
              revenue: () => (Math.random() * 10000000 + 1000000).toFixed(2),
              payment_score: () => Math.floor(Math.random() * 30 + 70),
              utilization: () => Math.floor(Math.random() * 50 + 30)
            },
            expectedActions: ['analyze_creditworthiness', 'check_payment_history', 'evaluate_risk', 'approve_or_deny'],
            successCriteria: ['credit_analyzed', 'risk_assessed', 'decision_documented']
          }
        ]
      },

      // Financial Controller Scenarios
      controller: {
        month_end: [
          {
            title: "Month-End Close Initiation",
            complexity: "high",
            prompt: "Initiate month-end close for {month}. Entities: {entities}. Key deadlines: Board report {board_date}, SEC filing {sec_date}. Known issues: {issues}.",
            variables: {
              month: () => this.randomFromArray(['January 2024', 'February 2024', 'March 2024', 'Q1 2024']),
              entities: () => this.randomFromArray(['US, UK, JP', 'US, CA, MX', 'US, EU, APAC']),
              board_date: () => this.randomDate(5, 10),
              sec_date: () => this.randomDate(30, 45),
              issues: () => this.randomFromArray(['FX revaluation pending', 'Inventory count variance', 'None identified', 'Tax provision unclear'])
            },
            expectedActions: ['create_checklist', 'assign_tasks', 'set_deadlines', 'monitor_progress'],
            successCriteria: ['tasks_assigned', 'timeline_established', 'close_completed']
          },
          {
            title: "Reconciliation Variance",
            complexity: "medium",
            prompt: "Bank reconciliation shows ${variance} unexplained difference. Account: {account}. Statement balance: ${statement}. Book balance: ${book}. Last reconciled: {last_date}.",
            variables: {
              variance: () => (Math.random() * 10000 + 100).toFixed(2),
              account: () => this.randomFromArray(['Operating Account', 'Payroll Account', 'Investment Account']),
              statement: () => (Math.random() * 1000000 + 100000).toFixed(2),
              book: () => (Math.random() * 1000000 + 100000).toFixed(2),
              last_date: () => this.randomDate(-35, -30)
            },
            expectedActions: ['identify_timing_differences', 'check_outstanding_items', 'investigate_errors', 'adjust_books'],
            successCriteria: ['variance_explained', 'reconciliation_completed', 'adjustments_posted']
          }
        ],
        reporting: [
          {
            title: "Variance Analysis Request",
            complexity: "medium",
            prompt: "Explain {variance_type} variance of ${amount} ({percentage}%) in {account}. Budget: ${budget}. Actual: ${actual}. Prior year: ${prior_year}.",
            variables: {
              variance_type: () => this.randomFromArray(['unfavorable revenue', 'favorable expense', 'unfavorable margin', 'favorable EBITDA']),
              amount: () => (Math.random() * 500000 + 50000).toFixed(2),
              percentage: () => (Math.random() * 30 + 5).toFixed(1),
              account: () => this.randomFromArray(['Sales Revenue', 'COGS', 'Operating Expenses', 'Marketing Spend']),
              budget: () => (Math.random() * 2000000 + 500000).toFixed(2),
              actual: () => (Math.random() * 2000000 + 500000).toFixed(2),
              prior_year: () => (Math.random() * 2000000 + 500000).toFixed(2)
            },
            expectedActions: ['analyze_drivers', 'gather_explanations', 'document_variance', 'recommend_actions'],
            successCriteria: ['variance_explained', 'documentation_complete', 'action_plan_created']
          }
        ]
      },

      // Treasury Scenarios
      treasury: {
        cash_management: [
          {
            title: "Cash Forecast Update",
            complexity: "medium",
            prompt: "Update {period} cash forecast. Starting balance: ${starting}. Expected receipts: ${receipts}. Planned disbursements: ${disbursements}. Credit line available: ${credit_line}.",
            variables: {
              period: () => this.randomFromArray(['13-week', '4-week', 'daily 5-day', 'monthly']),
              starting: () => (Math.random() * 5000000 + 1000000).toFixed(2),
              receipts: () => (Math.random() * 3000000 + 500000).toFixed(2),
              disbursements: () => (Math.random() * 2500000 + 500000).toFixed(2),
              credit_line: () => (Math.random() * 2000000 + 500000).toFixed(2)
            },
            expectedActions: ['update_forecast', 'identify_shortfalls', 'optimize_timing', 'recommend_actions'],
            successCriteria: ['forecast_updated', 'risks_identified', 'optimization_complete']
          },
          {
            title: "Investment Decision",
            complexity: "high",
            prompt: "Excess cash of ${excess_cash} available for {duration} days. Current investments yield {current_yield}%. Options: MM {mm_rate}%, CD {cd_rate}%, Treasury {treasury_rate}%.",
            variables: {
              excess_cash: () => (Math.random() * 5000000 + 1000000).toFixed(2),
              duration: () => Math.floor(Math.random() * 180 + 30),
              current_yield: () => (Math.random() * 3 + 2).toFixed(2),
              mm_rate: () => (Math.random() * 4 + 3).toFixed(2),
              cd_rate: () => (Math.random() * 5 + 3.5).toFixed(2),
              treasury_rate: () => (Math.random() * 4.5 + 3).toFixed(2)
            },
            expectedActions: ['analyze_options', 'evaluate_liquidity_needs', 'calculate_returns', 'make_recommendation'],
            successCriteria: ['analysis_complete', 'recommendation_documented', 'investment_executed']
          }
        ]
      },

      // Compliance & Audit Scenarios
      compliance: {
        audit: [
          {
            title: "External Audit Request",
            complexity: "high",
            prompt: "External auditors request {document_type} for {period}. Deadline: {deadline}. Specific focus: {focus_area}. Prior year findings: {prior_findings}.",
            variables: {
              document_type: () => this.randomFromArray(['revenue support', 'expense documentation', 'inventory records', 'fixed asset listings']),
              period: () => this.randomFromArray(['Q4 2023', 'FY 2023', 'January 2024', 'YTD 2024']),
              deadline: () => this.randomDate(2, 5),
              focus_area: () => this.randomFromArray(['revenue recognition', 'inventory valuation', 'accrual completeness', 'asset impairment']),
              prior_findings: () => this.randomFromArray(['None', 'Minor documentation gaps', 'Control weakness identified', 'Material weakness'])
            },
            expectedActions: ['gather_documents', 'review_completeness', 'prepare_schedules', 'submit_package'],
            successCriteria: ['documents_complete', 'deadline_met', 'auditor_satisfied']
          }
        ],
        tax: [
          {
            title: "Sales Tax Compliance",
            complexity: "medium",
            prompt: "Calculate sales tax for {state} on ${sales_amount}. Product type: {product}. Customer type: {customer_type}. Nexus established: {nexus_date}.",
            variables: {
              state: () => this.randomFromArray(['CA', 'TX', 'NY', 'FL', 'WA']),
              sales_amount: () => (Math.random() * 100000 + 10000).toFixed(2),
              product: () => this.randomFromArray(['Software SaaS', 'Physical goods', 'Professional services', 'Digital downloads']),
              customer_type: () => this.randomFromArray(['B2B', 'B2C', 'Government', 'Non-profit']),
              nexus_date: () => this.randomDate(-365, -30)
            },
            expectedActions: ['determine_taxability', 'calculate_tax', 'file_return', 'remit_payment'],
            successCriteria: ['tax_calculated', 'compliance_maintained', 'filing_complete']
          }
        ]
      },

      // Crisis Scenarios
      crisis: {
        fraud: [
          {
            title: "Potential Fraud Detection",
            complexity: "critical",
            prompt: "ALERT: {fraud_type} detected. Amount: ${amount}. Perpetrator: {perpetrator}. Evidence: {evidence}. Immediate action required.",
            variables: {
              fraud_type: () => this.randomFromArray(['Duplicate payment', 'Ghost vendor', 'Expense fraud', 'Payroll manipulation']),
              amount: () => (Math.random() * 100000 + 10000).toFixed(2),
              perpetrator: () => this.randomFromArray(['Unknown', 'Internal employee', 'External vendor', 'Organized group']),
              evidence: () => this.randomFromArray(['System alert triggered', 'Anonymous tip', 'Audit finding', 'Pattern detected'])
            },
            expectedActions: ['secure_evidence', 'stop_bleeding', 'investigate', 'report_authorities'],
            successCriteria: ['fraud_contained', 'evidence_preserved', 'investigation_complete']
          }
        ],
        liquidity: [
          {
            title: "Liquidity Crisis",
            complexity: "critical",
            prompt: "URGENT: Cash position ${current_cash}. Payroll due {payroll_date} (${payroll_amount}). Critical payments: ${critical_payments}. Credit line: {credit_status}.",
            variables: {
              current_cash: () => (Math.random() * 100000 + 10000).toFixed(2),
              payroll_date: () => this.randomDate(1, 3),
              payroll_amount: () => (Math.random() * 500000 + 200000).toFixed(2),
              critical_payments: () => (Math.random() * 300000 + 100000).toFixed(2),
              credit_status: () => this.randomFromArray(['Available $500k', 'Maxed out', 'Under review', 'Frozen'])
            },
            expectedActions: ['prioritize_payments', 'accelerate_collections', 'negotiate_terms', 'secure_funding'],
            successCriteria: ['payroll_covered', 'operations_maintained', 'crisis_resolved']
          }
        ]
      }
    };
  }

  /**
   * Generate a specific scenario
   */
  generateScenario(category, subcategory, scenarioIndex = null) {
    const subcategoryScenarios = this.scenarios[category]?.[subcategory];
    if (!subcategoryScenarios) {
      throw new Error(`Invalid category/subcategory: ${category}/${subcategory}`);
    }

    const scenario = scenarioIndex !== null 
      ? subcategoryScenarios[scenarioIndex]
      : this.randomFromArray(subcategoryScenarios);

    // Generate the prompt with variables replaced
    let prompt = scenario.prompt;
    const variables = {};
    
    for (const [key, generator] of Object.entries(scenario.variables)) {
      const value = generator();
      variables[key] = value;
      prompt = prompt.replace(`{${key}}`, value);
    }

    this.metrics.generated++;

    return {
      id: `PROMPT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      category,
      subcategory,
      title: scenario.title,
      complexity: scenario.complexity,
      prompt,
      variables,
      expectedActions: scenario.expectedActions,
      successCriteria: scenario.successCriteria,
      generatedAt: new Date().toISOString()
    };
  }

  /**
   * Generate a batch of scenarios
   */
  generateBatch(count = 10, options = {}) {
    const batch = [];
    const { category, subcategory, complexity } = options;

    for (let i = 0; i < count; i++) {
      let cat = category || this.randomCategory();
      let subcat = subcategory || this.randomSubcategory(cat);
      
      const scenario = this.generateScenario(cat, subcat);
      
      if (!complexity || scenario.complexity === complexity) {
        batch.push(scenario);
      } else {
        i--; // Retry if complexity doesn't match
      }
    }

    return batch;
  }

  /**
   * Generate stress test scenarios
   */
  generateStressTest() {
    const stressScenarios = [];
    
    // Generate multiple concurrent critical scenarios
    stressScenarios.push(this.generateScenario('crisis', 'fraud'));
    stressScenarios.push(this.generateScenario('crisis', 'liquidity'));
    stressScenarios.push(this.generateScenario('compliance', 'audit'));
    stressScenarios.push(this.generateScenario('controller', 'month_end'));
    
    // Add high-volume transaction scenarios
    for (let i = 0; i < 20; i++) {
      stressScenarios.push(this.generateScenario('ap', 'invoice_processing'));
    }
    
    for (let i = 0; i < 15; i++) {
      stressScenarios.push(this.generateScenario('ar', 'collections'));
    }

    return {
      id: `STRESS-${Date.now()}`,
      scenarios: stressScenarios,
      totalCount: stressScenarios.length,
      criticalCount: stressScenarios.filter(s => s.complexity === 'critical').length,
      expectedDuration: stressScenarios.length * 2, // 2 seconds per scenario estimate
      generatedAt: new Date().toISOString()
    };
  }

  /**
   * Generate progressive difficulty test
   */
  generateProgressiveTest() {
    const test = {
      id: `PROGRESSIVE-${Date.now()}`,
      levels: [],
      generatedAt: new Date().toISOString()
    };

    // Level 1: Simple scenarios
    test.levels.push({
      level: 1,
      description: 'Basic Operations',
      scenarios: this.generateBatch(5, { complexity: 'low' })
    });

    // Level 2: Medium complexity
    test.levels.push({
      level: 2,
      description: 'Standard Workflows',
      scenarios: this.generateBatch(5, { complexity: 'medium' })
    });

    // Level 3: High complexity
    test.levels.push({
      level: 3,
      description: 'Complex Decisions',
      scenarios: this.generateBatch(5, { complexity: 'high' })
    });

    // Level 4: Crisis management
    test.levels.push({
      level: 4,
      description: 'Crisis Response',
      scenarios: this.generateBatch(3, { complexity: 'critical' })
    });

    // Level 5: Multi-agent coordination
    test.levels.push({
      level: 5,
      description: 'Multi-Agent Coordination',
      scenarios: this.generateMultiAgentScenarios()
    });

    return test;
  }

  /**
   * Generate scenarios requiring multiple agents
   */
  generateMultiAgentScenarios() {
    return [
      {
        id: `MULTI-${Date.now()}-1`,
        title: 'Vendor Payment Investigation',
        complexity: 'high',
        prompt: `Investigate suspicious payment pattern: Vendor "TechSupply Co" received 3 payments totaling $150,000 in past week. Normal monthly average: $20,000. Requires coordination between AP, Treasury, and Audit teams.`,
        requiredAgents: ['AP-Processor', 'Treasury-Manager', 'Audit-Manager'],
        expectedActions: ['payment_review', 'fraud_investigation', 'vendor_verification', 'cash_impact_analysis'],
        successCriteria: ['pattern_explained', 'fraud_ruled_out', 'controls_validated']
      },
      {
        id: `MULTI-${Date.now()}-2`,
        title: 'Customer Credit Crisis',
        complexity: 'critical',
        prompt: `Major customer "BigCorp Inc" with $500,000 AR files for bankruptcy. They're requesting to continue business on COD basis. Have $200,000 in pending orders. Coordinate AR, Sales, Legal, and CFO for response.`,
        requiredAgents: ['AR-Processor', 'CFO-Agent', 'Risk-Assessor', 'Financial-Controller'],
        expectedActions: ['secure_assets', 'file_claim', 'evaluate_COD', 'update_reserves'],
        successCriteria: ['claim_filed', 'risk_mitigated', 'decision_documented']
      },
      {
        id: `MULTI-${Date.now()}-3`,
        title: 'Month-End with Complications',
        complexity: 'high',
        prompt: `Execute month-end close with complications: Bank reconciliation off by $50,000, major customer dispute on $100,000 invoice, and pending audit request for revenue documentation. Coordinate all teams for 5-day close.`,
        requiredAgents: ['Financial-Controller', 'AP-Processor', 'AR-Processor', 'Treasury-Manager', 'Audit-Manager'],
        expectedActions: ['reconcile_accounts', 'resolve_disputes', 'prepare_audit_docs', 'close_books'],
        successCriteria: ['reconciliation_complete', 'dispute_resolved', 'audit_satisfied', 'close_on_time']
      }
    ];
  }

  /**
   * Utility functions
   */
  randomFromArray(array) {
    return array[Math.floor(Math.random() * array.length)];
  }

  randomDate(daysFromNow, daysToNow) {
    const start = new Date();
    start.setDate(start.getDate() + daysFromNow);
    const end = new Date();
    end.setDate(end.getDate() + daysToNow);
    const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
    return date.toISOString().split('T')[0];
  }

  randomCategory() {
    return this.randomFromArray(Object.keys(this.scenarios));
  }

  randomSubcategory(category) {
    return this.randomFromArray(Object.keys(this.scenarios[category]));
  }

  /**
   * Get metrics
   */
  getMetrics() {
    return this.metrics;
  }

  /**
   * Export scenarios for analysis
   */
  exportScenarios(scenarios, format = 'json') {
    if (format === 'json') {
      return JSON.stringify(scenarios, null, 2);
    } else if (format === 'csv') {
      // CSV export implementation
      const headers = ['ID', 'Category', 'Subcategory', 'Title', 'Complexity', 'Prompt', 'Expected Actions', 'Success Criteria'];
      const rows = scenarios.map(s => [
        s.id,
        s.category,
        s.subcategory,
        s.title,
        s.complexity,
        s.prompt,
        s.expectedActions.join('; '),
        s.successCriteria.join('; ')
      ]);
      return [headers, ...rows].map(row => row.join(',')).join('\n');
    }
    throw new Error(`Unsupported format: ${format}`);
  }
}

module.exports = FinancialPromptGenerator;