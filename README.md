# FinOps Agents - Intelligent Financial Operations System

**Production-Ready Multi-Agent System with Real Processing, Validation, and Learning**

## Overview

This framework implements a hierarchical multi-agent system specifically designed for financial operations teams. It provides automated workflows for accounting, financial reporting, compliance, and financial analysis tasks.

## Agent Architecture

### Core Agents (Always Active)
- **CFO Agent**: Chief orchestrator for all financial operations
- **Financial Controller**: Manages day-to-day financial operations
- **Treasury Manager**: Cash management and banking relationships
- **FP&A Director**: Financial planning and analysis

### Specialist Agents (On-Demand)
- **Tax Compliance Specialist**: Tax calculations and filing
- **Audit Manager**: Internal controls and audit preparation
- **Accounts Payable**: Vendor payment processing
- **Accounts Receivable**: Customer billing and collections
- **Payroll Processor**: Payroll calculations and compliance
- **Expense Analyst**: Expense report processing and analysis
- **Risk Assessor**: Financial risk identification and mitigation

### Sub-Agents (Task-Specific)
- Dynamically spawned for specific tasks like month-end close, budget variance analysis, or regulatory reporting

## Key Features

- **Automated Financial Workflows**: Month-end close, financial reporting, reconciliations
- **Real-time Anomaly Detection**: Identify unusual transactions and budget variances
- **Compliance Monitoring**: Track regulatory requirements and ensure adherence
- **Intelligent Document Processing**: Extract data from invoices, receipts, and statements
- **Multi-System Integration**: Connect with ERP, banking, and financial systems
- **Collaborative Decision Making**: Agents work together for complex financial decisions

## Project Structure

```
finops-agents/
├── agents/
│   ├── core/           # Primary always-active agents
│   ├── specialists/     # Domain-specific expert agents
│   └── sub-agents/      # Dynamically spawned task agents
├── prompts/
│   ├── core/           # Prompts for core agents
│   ├── specialists/    # Prompts for specialist agents
│   └── templates/      # Reusable prompt templates
├── config/             # Agent configurations and settings
├── docs/               # Documentation and guides
├── tests/              # Test suites for agents
└── utils/              # Shared utilities and helpers
```

## 🚀 Getting Started

### One Command Setup
```bash
# Install dependencies (one time)
npm install

# Start everything (single window)
npm start
# OR on Windows:
start.bat
```

**That's it!** Open http://localhost:3000 and click "Start Training" to watch agents learn.

### What You Get
- ✅ **Real agent processing** (not simulation)
- ✅ **Single unified dashboard** (no multiple windows)
- ✅ **Automatic learning** from successes/failures
- ✅ **Hardware optimized** (32 CPU threads, 256GB RAM)
- ✅ **Zero configuration** required

## Agent Communication Protocol

Agents communicate using a standardized JSON message format:

```json
{
  "from": "sender-agent",
  "to": "receiver-agent",
  "type": "request|response|notification|alert",
  "priority": "low|medium|high|critical",
  "message": "Human-readable message",
  "data": {
    // Structured data payload
  },
  "timestamp": "ISO 8601 timestamp",
  "correlation_id": "unique-request-id"
}
```

## Financial Metrics Tracked

- Budget variance analysis
- Cash flow forecasting accuracy
- Days Sales Outstanding (DSO)
- Days Payable Outstanding (DPO)
- Working capital optimization
- Compliance score
- Process automation rate
- Exception handling efficiency

## Compliance & Security

- SOX compliance tracking
- GDPR data protection
- PCI DSS for payment processing
- Audit trail maintenance
- Role-based access control
- Encryption for sensitive financial data

## 📊 Unified Dashboard

**Everything runs from a single server at http://localhost:3000**

### Features
- **Command Center**: Single interface for all operations
- **Real-Time Monitoring**: Watch agents process tasks live
- **Training Mode**: One-click automated agent training
- **Performance Tracking**: Success rates, learning curves, metrics
- **No Multiple Windows**: Everything consolidated

### Tabs Available
- **Training**: Start/stop agent training with one button
- **Monitoring**: Real-time agent activity
- **Performance**: Detailed metrics and analytics
- **Learning**: View stored feedback and improvements

### Dashboard Features

- **Real-time Metrics**: Monitor agent performance, success rates, and response times
- **Multi-LLM Status**: Track the status of 5 LLMs (OpenAI, Claude, Grok, Perplexity, Google)
- **Agent Performance**: View individual agent scores and trends
- **Server Connection Status**: Visual indicators for server connectivity
- **Test Execution**: Run test suites directly from the dashboard
- **Data Export**: Export performance reports in JSON format
- **Offline Mode**: Works without servers using mock data and localStorage

### Operating Modes

1. **Standalone Mode** (Dashboard only):
   - Works with simulated data
   - All features available except live testing
   - Good for UI development and demos

2. **Connected Mode** (With servers):
   - Real-time data from Multi-LLM Validator
   - Live test execution
   - Actual LLM status monitoring
   - Performance metrics tracking

### Testing Framework

Run comprehensive tests:
```bash
# Interactive prompt testing
npm run test:prompts

# Run full test suite
npm run test:run

# Run simulation
npm run simulate
```

## 🔍 Proof This is Real (Not Simulation)

### How to Verify
1. **Run Test**: `node test-real-agents.js`
2. **Check Logs**: Watch orchestrator console for real processing
3. **Variable Times**: Execution times vary (not fixed delays)
4. **Validation Failures**: Some tasks fail (real validation)
5. **Learning Data**: Check `data/learning/` folder for feedback files

### Key Components
- **orchestrator-real.js**: Actual task routing and validation
- **Hallucination Detection**: Catches fake dates, amounts, companies
- **Success Validation**: Checks against financial rules
- **Feedback Loop**: Stores learning data for improvement

## 🛠️ Technical Details

### Hardware Optimization
```javascript
// Automatically detects and uses:
- 32 CPU threads for parallel processing
- 256GB RAM for large-scale operations  
- GPU acceleration when available
- 8 worker processes for optimal throughput
```

### Agent Learning System
1. **Task Execution** → Agent processes with LLM/rules
2. **Validation** → Check against success criteria
3. **Hallucination Check** → Detect invalid data
4. **Scoring** → Calculate performance (0-100%)
5. **Feedback** → Identify improvements needed
6. **Storage** → Save to `data/learning/`
7. **Improvement** → Apply learning to future tasks

## 📁 Project Structure (Clean & Organized)

```
finops-agents/
├── server.js              # ← START HERE (unified server)
├── start.bat             # ← OR HERE (Windows)
├── agents/
│   └── core/
│       └── orchestrator-real.js  # Real orchestration
├── dashboard/            # Web interface
├── data/
│   ├── learning/        # Agent feedback
│   └── metrics/         # Performance data
└── tools/               # Training & tracking
```

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| Port 3000 in use | Change PORT in .env file |
| Agents not learning | Check `data/learning/` exists |
| High CPU usage | Normal during training, adjust workers in server.js |
| WebSocket error | Ensure no firewall blocking |

## 📈 Performance Standards

Following enterprise-grade standards from meterr:
- **No `any` types** - Explicit TypeScript types
- **Validation required** - All inputs validated
- **Error handling** - Comprehensive error management
- **Performance monitoring** - Real-time metrics
- **Security** - No hardcoded credentials

## License

MIT

---

**Remember**: This is REAL agent processing with validation, hallucination detection, and learning. Not a simulation.