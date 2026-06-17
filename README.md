# Agent-Based Testing System
![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue)
![Playwright](https://img.shields.io/badge/Automation-Playwright-green)
![Ollama](https://img.shields.io/badge/AI-Ollama-orange)
![Status](https://img.shields.io/badge/Status-POC-yellow)

A Proof of Concept built using Playwright, TypeScript, and Ollama to explore how AI agents can automate different stages of the software testing lifecycle.

The project demonstrates how multiple agents can collaborate to transform requirements into executable UI and API tests, execute them, analyze failures, generate reports, and track testing trends.

This repository was created for learning and experimentation purposes and serves as a baseline architecture that can be extended into a more advanced AI-driven testing platform.

---

# Why I Built This

I built this project to learn and experiment with:

- Playwright Test Automation
- TypeScript
- Agent-Based System Design
- Local LLM Integration using Ollama
- Automated Test Generation
- AI-Assisted Software Testing
- Reporting and Defect Analysis

The objective was to understand how AI agents can participate in different stages of the testing lifecycle and provide a foundation for future enhancements.

---

# Current Capabilities

- Rule-Based Test Planning
- AI-Based Test Planning
- Test Case Validation
- Playwright Test Generation
- Automated Test Execution
- Failure Analysis
- HTML Reporting
- Defect Tracking
- Trend Analysis

---

# Architecture

The system is organized into multiple layers. Requirements are processed by specialized agents, Playwright executes generated tests, and reporting agents analyze and visualize results.

```text
                        ┌─────────────────────┐
                        │   Requirements      │
                        │ requirements.txt    │
                        └──────────┬──────────┘
                                   │
                                   ▼

┌──────────────────────────────────────────────────────────┐
│                     Agent Layer                          │
│                                                          │
│  • Test Planner Agent                                   │
│  • AI Test Planner Agent                                │
│  • Validation Agent                                     │
│  • Test Generator Agent                                 │
│  • Debugging Agent                                      │
│  • Defect Agent                                         │
│  • Reporting Agent                                      │
│  • Trend Agent                                          │
└──────────────────────────┬───────────────────────────────┘
                           │
                           ▼

                 ┌─────────────────────┐
                 │ Playwright Layer    │
                 │ UI & API Execution  │
                 └──────────┬──────────┘
                            │
                            ▼

                 ┌─────────────────────┐
                 │ Reporting Layer     │
                 │ Reports & Trends    │
                 └─────────────────────┘

                            ▲
                            │

                 ┌─────────────────────┐
                 │ Ollama / LLM        │
                 │ AI Planning         │
                 └─────────────────────┘
```

---

# End-to-End Flow

The following diagram shows the execution flow from requirements to final reporting.

```text
requirements.txt
        │
        ▼
┌──────────────────┐
│ Planning Agent   │
│ Rule-Based / AI  │
└────────┬─────────┘
         ▼
   testCases.json
         │
         ▼
┌──────────────────┐
│ Validation Agent │
└────────┬─────────┘
         ▼
┌──────────────────┐
│ Generator Agent  │
└────────┬─────────┘
         ▼
Generated Playwright Tests
         │
         ▼
┌──────────────────┐
│ Playwright Run   │
└────────┬─────────┘
         ▼
   results.json
         │
 ┌───────┼────────┬─────────┐
 ▼       ▼        ▼         ▼

Debug  Defect  Report   Trend
Agent  Agent   Agent    Agent

 │       │       │        │
 ▼       ▼       ▼        ▼

Debug  Defects  HTML   Dashboard
Info    Log    Report   Trends
```

---

# Agent Responsibilities

## Test Planner Agent

### Purpose

Converts requirements into structured test cases.

### Input

```text
requirements.txt
```

### Output

```text
testCases.json
```

### Responsibilities

- Parse requirements
- Generate test cases
- Assign test IDs
- Categorize tests
- Create metadata

---

## AI Test Planner Agent

### Purpose

Generates test cases using a local LLM.

### Responsibilities

- Send requirements to Ollama
- Generate structured test cases
- Normalize AI output
- Save generated test cases

---

## Validation Agent

### Purpose

Validates generated test cases before execution.

### Responsibilities

- JSON Schema Validation
- Rule Validation
- Data Integrity Checks

---

## Test Generator Agent

### Purpose

Generates executable Playwright test scripts.

### Responsibilities

- Generate UI Tests
- Generate API Tests
- Inject Test Data
- Add Assertions

---

## Debugging Agent

### Purpose

Analyzes execution failures.

### Responsibilities

- Parse Playwright Results
- Identify Failure Patterns
- Suggest Possible Causes

---

## Defect Agent

### Purpose

Creates structured defect records.

### Responsibilities

- Severity Classification
- Error Capture
- Evidence Collection

---

## Reporting Agent

### Purpose

Generates execution reports.

### Responsibilities

- Execution Summary
- Requirement Coverage
- Detailed Results

---

## Trend Agent

### Purpose

Tracks testing metrics across executions.

### Responsibilities

- Historical Tracking
- Pass/Fail Trends
- Dashboard Generation

---

# AI Planning Flow

The AI planning workflow uses Ollama to convert requirements into structured test cases.

```text
Requirements
      │
      ▼
  Ollama LLM
      │
      ▼
AI Planner Agent
      │
      ▼
Generated Test Cases
      │
      ▼
Validation Agent
```

### Benefits

- Local Execution
- No API Cost
- Offline Experimentation
- Model Flexibility

### Default Model

```text
llama3.1:8b
```

---

# Tech Stack

- Automation: Playwright
- Language: TypeScript
- Runtime: Node.js
- AI / LLM: Ollama (Llama 3.1 8B)
- Validation: AJV
- Reporting: HTML Reports, Chart.js

---

# Project Structure

```text
agent-testing-system/
│
├── agents/
│   ├── testPlannerAgent.ts
│   ├── aiTestPlannerAgent.ts
│   ├── validationAgent.ts
│   ├── testGeneratorAgent.ts
│   ├── testListAgent.ts
│   ├── debuggingAgent.ts
│   ├── reportingAgent.ts
│   ├── defectAgent.ts
│   └── trendAgent.ts
│
├── src/
│   └── ai/
│       ├── aiClient.ts
│       └── prompts/
│
├── tests/
│   ├── ui/
│   └── api/
│
├── data/
│   ├── requirements.txt
│   ├── testCases.json
│   └── testData.json
│
├── schemas/
│
├── reports/
│
├── pages/
│
├── config/
│
├── playwright.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

---

# Setup & Installation

## Prerequisites

Install:

- Node.js
- npm
- Git

Optional (For AI Planning)

- Ollama

---

## Clone Repository

```bash
git clone https://github.com/yourusername/agent-testing-system.git
cd agent-testing-system
```

---

## Install Dependencies

```bash
npm install
```

---

## Install Playwright Browsers

```bash
npx playwright install
```

---

## Environment Variables

Create a local `.env` file from the provided example before using AI planning.

```bash
cp .env.example .env
```

The AI client reads:

- `LOCAL_LLM_URL` — local LLM endpoint (default: `http://localhost:11434`)
- `LOCAL_LLM_MODEL` — Ollama model name (default: `llama3.1:8b`)

`.env` is excluded from source control by `.gitignore`.

---

## Install Ollama

Download and install Ollama.

---

## Pull LLM Model

```bash
ollama pull llama3.1:8b
```

---

## Start Ollama

```bash
ollama serve
```

---

## Generated Test Output

The `testGeneratorAgent` creates one Playwright spec file per requirement under:

- `tests/ui/generated/`
- `tests/api/generated/`

Legacy generated artifacts are cleaned during generation so the generated directories remain current.

Use the dedicated generated test runner when you want to execute only generated suite files:

```bash
npm run test:generated
```

---

# Running the System

## Rule-Based Flow

```bash
npm run agent-run
```

Pipeline:

```text
Planner
   ↓
Validator
   ↓
Generator
   ↓
Playwright
   ↓
Debug Agent
   ↓
Report Agent
   ↓
Defect Agent
```

---

## AI-Based Flow

```bash
npm run ai-agent-run
```

Pipeline:

```text
AI Planner
    ↓
Validator
    ↓
Generator
    ↓
Playwright
```

---

## Run Individual Components

```bash
npm run planner

npm run ai-planner

npm run validate-cases

npm run generator

npm run test

npm run debug-agent

npm run report-agent

npm run defect-agent

npm run trend-agent
```

---

# Example Workflow

```text
Requirements
      ↓
Planner Agent
      ↓
Test Cases
      ↓
Validation Agent
      ↓
Playwright Script Generation
      ↓
Test Execution
      ↓
Debugging & Defect Analysis
      ↓
HTML Reporting
      ↓
Trend Dashboard
```

---

# Future Enhancements

This project serves as a baseline architecture for future experimentation.

### AI Enhancements

- Requirement Ambiguity Detection
- AI-Generated Test Data
- AI-Generated Assertions
- Root Cause Analysis
- Failure Clustering

### Self-Healing Capabilities

- Dynamic Locator Recovery
- Automatic Selector Updates
- Smart Retry Strategies

### Integrations

- Jira Integration
- Slack Notifications
- Jenkins Integration
- Azure DevOps Integration

### Advanced Testing

- Visual Testing
- Accessibility Testing
- Performance Testing
- Mobile Testing

### Additional Agents

- Self-Healing Agent
- Reviewer Agent
- Test Optimization Agent
- Defect Prediction Agent

---

# Learning Outcomes

Through this project I explored:

- Agent-Based Architectures
- AI-Assisted Test Automation
- Playwright Framework Design
- Local LLM Integration
- Automated Reporting
- Defect Analysis Workflows
- End-to-End Testing Pipelines
