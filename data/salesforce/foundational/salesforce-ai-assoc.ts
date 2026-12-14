import { Question } from '@/types';

export const salesforceAiAssocQuestions: Question[] = [
  {
    id: 'sfdc-ai-001',
    type: 'single-choice',
    topic: 'Einstein Trust Layer & Privacy',
    question: 'How does the Salesforce Einstein Trust Layer prevent customer proprietary CRM data from being retained or used for model training by third-party LLM providers?',
    options: [
      'Zero Data Retention agreement, dynamic data masking of PII, and toxicity/hallucination guardrails',
      'By converting all customer data into publicly accessible blogs',
      'By running all queries exclusively during weekend maintenance windows',
      'By disabling all outbound HTTPS internet access',
    ],
    correctAnswer: 0,
    explanation:
      'The Einstein Trust Layer enforces zero-data retention with LLM providers, performs real-time PII masking before API calls, de-masks upon response return, and logs safety/audit telemetry into Data Cloud.',
  },
  {
    id: 'sfdc-ai-002',
    type: 'single-choice',
    topic: 'Data Cloud & Grounding',
    question: 'What is the role of Salesforce Data Cloud in grounding Generative AI responses across the Einstein 1 Platform?',
    options: [
      'Harmonizes unified customer profiles from siloed enterprise data streams to ground LLM prompts in real-time context',
      'Acts as a simple CSV file download folder',
      'Deletes un-contacted leads after 24 hours',
      'Replaces the standard Salesforce relational database with Excel spreadsheets',
    ],
    correctAnswer: 0,
    explanation:
      'Salesforce Data Cloud ingests streaming and batch enterprise data, unifies identities into a unified Customer 360 data model, and feeds relevant, real-time context into Einstein prompt templates.',
  },
  {
    id: 'sfdc-ai-003',
    type: 'single-choice',
    topic: 'Generative AI Capabilities in CRM',
    question: 'Which Einstein 1 generative AI capability allows customer service agents to automatically generate personalized case replies and work summaries?',
    options: [
      'Einstein Service Replies & Work Summaries',
      'Apex Batch Schedulers',
      'Standard Email Alerts workflow',
      'Visualforce PDF renderers',
    ],
    correctAnswer: 0,
    explanation:
      'Einstein Service Replies and Work Summaries use generative AI grounded in case history, knowledge base articles, and customer context to produce drafted responses and case resolution summaries.',
  },
  {
    id: 'sfdc-ai-004',
    type: 'single-choice',
    topic: 'Ethical AI & Bias Mitigation',
    question: 'According to Salesforce Trusted AI Principles, which principle mandates that humans maintain oversight and approval over high-stakes automated AI decisions?',
    options: [
      'Human-in-the-Loop (Accountability & Transparency)',
      'Total Automation without Intervention',
      'Blackbox Algorithmic Autonomy',
      'Continuous Unsupervised Learning',
    ],
    correctAnswer: 0,
    explanation:
      'Salesforce Trusted AI Principles emphasize Human-in-the-Loop oversight, ensuring users review and approve critical recommendations or customer-facing messages before execution.',
  },
  {
    id: 'sfdc-ai-005',
    type: 'single-choice',
    topic: 'Prompt Builder in Salesforce',
    question: 'What is the purpose of Prompt Builder in the Salesforce Einstein 1 Platform?',
    options: [
      'Enables administrators and developers to create reusable, grounded prompt templates dynamically incorporating CRM and Data Cloud fields',
      'Generates CSS stylesheets for Experience Cloud sites',
      'Compiles C++ source code into bytecode',
      'Resets forgotten user passwords automatically',
    ],
    correctAnswer: 0,
    explanation:
      'Prompt Builder allows teams to design, test, and manage reusable prompt templates that securely merge dynamic CRM records, Flow outputs, and Data Cloud telemetry into LLM prompts.',
  },
];
