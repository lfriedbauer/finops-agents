#!/usr/bin/env node

/**
 * Demo: Generate CFO Questions and Test Prompts
 * This demonstrates how the system generates financial test scenarios
 */

const promptGenerator = require('./tools/prompt-generator');
const axios = require('axios');

console.log(`
╔══════════════════════════════════════════════════════╗
║        CFO Question Generation Demo                  ║
╚══════════════════════════════════════════════════════╝
`);

// Example CFO strategic questions
const cfoQuestions = [
  {
    category: "Cost Optimization",
    question: "How can we reduce our operational expenses by 15% without impacting service quality?",
    context: "Q4 budget review shows 20% YoY increase in OpEx"
  },
  {
    category: "Cash Flow Management", 
    question: "What strategies can improve our DSO from 45 to 30 days?",
    context: "AR aging shows $2.5M over 60 days"
  },
  {
    category: "Risk Assessment",
    question: "What are our top 3 financial risks for next quarter and mitigation strategies?",
    context: "Market volatility and supply chain disruptions"
  },
  {
    category: "Compliance",
    question: "How do we ensure SOX compliance while automating month-end close?",
    context: "Manual processes taking 10 business days"
  },
  {
    category: "Investment Analysis",
    question: "Should we invest $5M in new ERP system with 3-year payback?",
    context: "Current systems causing $500K/year in inefficiencies"
  }
];

// Function to generate test prompts from CFO question
function generateTestPrompts(cfoQuestion) {
  console.log(`\n📊 CFO Question: "${cfoQuestion.question}"`);
  console.log(`   Context: ${cfoQuestion.context}`);
  console.log(`   Category: ${cfoQuestion.category}\n`);
  
  console.log('Generated Test Prompts:');
  console.log('─'.repeat(60));
  
  // Generate specific test prompts based on question category
  const prompts = [];
  
  switch(cfoQuestion.category) {
    case "Cost Optimization":
      prompts.push({
        title: "Analyze departmental spending",
        prompt: "Review Q3 expense reports and identify top 10 cost drivers. Calculate potential savings from each area with minimal service impact.",
        complexity: "high",
        expectedCapabilities: ["data analysis", "cost modeling", "impact assessment"],
        successCriteria: "Identify specific cost reduction opportunities totaling 15%",
        financialImpact: "$1.5M annual savings"
      });
      prompts.push({
        title: "Vendor contract optimization",
        prompt: "Analyze all vendor contracts over $100K. Identify renegotiation opportunities and volume discount potential.",
        complexity: "medium",
        expectedCapabilities: ["contract analysis", "negotiation strategy"],
        successCriteria: "List of vendors with savings potential and negotiation tactics",
        financialImpact: "$500K annual savings"
      });
      break;
      
    case "Cash Flow Management":
      prompts.push({
        title: "AR aging analysis",
        prompt: "Analyze accounts receivable aging. Identify top 20 delinquent accounts and recommend collection strategies.",
        complexity: "high",
        expectedCapabilities: ["AR analysis", "credit risk assessment", "collection strategies"],
        successCriteria: "Actionable plan to reduce DSO by 15 days",
        financialImpact: "$2.5M cash flow improvement"
      });
      prompts.push({
        title: "Payment terms optimization",
        prompt: "Review customer payment terms. Propose early payment discounts and late payment penalties structure.",
        complexity: "medium",
        expectedCapabilities: ["financial modeling", "customer analysis"],
        successCriteria: "Terms structure improving cash collection by 20%",
        financialImpact: "$500K monthly cash flow improvement"
      });
      break;
      
    case "Risk Assessment":
      prompts.push({
        title: "Financial risk matrix",
        prompt: "Create comprehensive risk assessment matrix for Q1. Include probability, impact, and mitigation strategies for each risk.",
        complexity: "critical",
        expectedCapabilities: ["risk modeling", "scenario planning", "mitigation strategies"],
        successCriteria: "Complete risk matrix with quantified impacts",
        financialImpact: "Potential loss prevention of $5M"
      });
      break;
      
    case "Compliance":
      prompts.push({
        title: "SOX automation roadmap",
        prompt: "Design automated controls for month-end close process. Ensure SOX compliance while reducing close time to 5 days.",
        complexity: "critical",
        expectedCapabilities: ["SOX knowledge", "process automation", "control design"],
        successCriteria: "Detailed automation plan with compliance checkpoints",
        financialImpact: "$200K annual labor savings"
      });
      break;
      
    case "Investment Analysis":
      prompts.push({
        title: "ERP ROI calculation",
        prompt: "Build detailed ROI model for $5M ERP investment. Include implementation costs, efficiency gains, and risk factors.",
        complexity: "high",
        expectedCapabilities: ["ROI modeling", "TCO analysis", "risk assessment"],
        successCriteria: "Complete financial model with NPV and payback analysis",
        financialImpact: "$5M investment, $2M annual return"
      });
      break;
  }
  
  // Display generated prompts
  prompts.forEach((prompt, index) => {
    console.log(`\n${index + 1}. ${prompt.title}`);
    console.log(`   Prompt: ${prompt.prompt}`);
    console.log(`   Complexity: ${prompt.complexity}`);
    console.log(`   Financial Impact: ${prompt.financialImpact}`);
    console.log(`   Success Criteria: ${prompt.successCriteria}`);
  });
  
  return prompts;
}

// Function to simulate multi-LLM validation
async function simulateMultiLLMValidation(prompts) {
  console.log('\n\n🤖 Simulating Multi-LLM Validation:');
  console.log('═'.repeat(60));
  
  // Check if Multi-LLM Validator server is running
  try {
    const response = await axios.get('http://localhost:3001/health');
    console.log('✅ Multi-LLM Validator Server is running');
    console.log('   Available LLMs:', response.data.llms.join(', '));
    
    // Send prompts for validation
    console.log('\n📤 Sending prompts for validation...');
    const validationResponse = await axios.post('http://localhost:3001/validate-prompts', {
      prompts: prompts
    });
    
    console.log('✅ Validation complete!');
    console.log('   Consensus achieved:', validationResponse.data.validation.length, 'prompts validated');
    
  } catch (error) {
    console.log('⚠️  Multi-LLM Validator Server not running');
    console.log('   Using simulated validation results...\n');
    
    // Simulate validation results
    const simulatedLLMs = ['OpenAI GPT-4', 'Claude 3.5', 'Google Gemini', 'Perplexity', 'Grok 2'];
    
    prompts.forEach(prompt => {
      console.log(`\n   Validating: "${prompt.title}"`);
      
      // Simulate consensus scores
      const consensusScore = Math.floor(Math.random() * 30) + 70; // 70-100%
      const llmAgreement = Math.floor(Math.random() * 2) + 3; // 3-5 LLMs
      
      console.log(`   ├─ Consensus Score: ${consensusScore}%`);
      console.log(`   ├─ LLM Agreement: ${llmAgreement}/5 LLMs agree`);
      console.log(`   ├─ Hallucination Risk: ${consensusScore > 85 ? 'Low' : 'Medium'}`);
      console.log(`   └─ Recommendation: ${consensusScore > 80 ? '✅ Ready for testing' : '⚠️ Needs refinement'}`);
    });
  }
}

// Interactive mode
async function interactiveMode() {
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  console.log('\n\n📝 Interactive CFO Question Mode');
  console.log('─'.repeat(60));
  console.log('Enter your own CFO question or type "demo" to see examples\n');
  
  rl.question('CFO Question: ', async (answer) => {
    if (answer.toLowerCase() === 'demo') {
      // Run through demo questions
      for (const question of cfoQuestions) {
        const prompts = generateTestPrompts(question);
        await simulateMultiLLMValidation(prompts);
        
        // Wait 2 seconds between demos
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } else {
      // Process custom question
      const customQuestion = {
        category: "Custom",
        question: answer,
        context: "User-provided strategic question"
      };
      
      const prompts = generateTestPrompts(customQuestion);
      await simulateMultiLLMValidation(prompts);
    }
    
    console.log('\n\n✨ Demo Complete!');
    console.log('─'.repeat(60));
    console.log('This demonstrates how CFO questions are transformed into');
    console.log('specific test prompts and validated across multiple LLMs.');
    
    rl.close();
  });
}

// Main execution
async function main() {
  // Show sample CFO questions
  console.log('Sample CFO Questions Available:');
  console.log('─'.repeat(60));
  cfoQuestions.forEach((q, i) => {
    console.log(`${i + 1}. [${q.category}] ${q.question}`);
  });
  
  // Start interactive mode
  await interactiveMode();
}

// Run the demo
main().catch(console.error);