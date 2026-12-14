import { Question } from '@/types';

export const salesforceAiSpecQuestions: Question[] = [
  {
    id: 'sfdc-spec-001',
    type: 'single-choice',
    topic: 'Agentforce (Autonomous Agents)',
    question: 'How does Salesforce Agentforce differ from traditional rule-based chatbots and static copilots?',
    options: [
      'Agentforce uses autonomous reasoning engines to evaluate context, select relevant actions/tools dynamically, and execute multi-step business workflows without rigid decision trees',
      'Agentforce only supports hardcoded IF/ELSE flowchart branches',
      'Agentforce cannot access Salesforce Flow or Apex invocable methods',
      'Agentforce requires manual operator typing for every reply',
    ],
    correctAnswer: 0,
    explanation:
      'Agentforce represents autonomous AI agents powered by the Atlas Reasoning Engine, which reasons through complex customer requests, dynamically selects from libraries of Flow/Apex actions, and autonomously executes business tasks.',
  },
  {
    id: 'sfdc-spec-002',
    type: 'single-choice',
    topic: 'Einstein Copilot & Reasoning Engine',
    question: 'In the Einstein 1 Architecture, what is the role of the Atlas Reasoning Engine?',
    options: [
      'Evaluates user intent, breaks down goals into logical sub-tasks, queries Data Cloud for grounding, selects actions, and verifies outputs against the Einstein Trust Layer',
      'Compresses JPEG images uploaded to Chatter',
      'Manages SSL certificate rotation on custom domains',
      'Calculates sales commission payout formulas in standard reports',
    ],
    correctAnswer: 0,
    explanation:
      'The Atlas Reasoning Engine acts as the brain of Agentforce and Copilot, orchestrating multi-step planning, dynamic action invocation, context retrieval from Data Cloud, and trust evaluation.',
  },
  {
    id: 'sfdc-spec-003',
    type: 'single-choice',
    topic: 'Model Builder & BYO-LLM',
    question: 'Which capability in Salesforce Model Builder allows enterprises to connect proprietary fine-tuned foundation models hosted on AWS Bedrock or Azure OpenAI?',
    options: [
      'Bring Your Own LLM (BYO-LLM) integration via secure private interconnects',
      'Downloading model weights directly onto Salesforce multi-tenant application servers',
      'Manually copying model parameters into custom metadata types',
      'BYO-LLM is strictly unsupported in Salesforce',
    ],
    correctAnswer: 0,
    explanation:
      'Salesforce Model Builder supports BYO-LLM (Bring Your Own LLM), allowing organizations to connect custom foundation models hosted in Amazon Bedrock, Google Vertex AI, or Azure OpenAI via secure zero-data-retention gateways.',
  },
  {
    id: 'sfdc-spec-004',
    type: 'single-choice',
    topic: 'Data Cloud Vector Database & Hybrid Search',
    question: 'How does Salesforce Data Cloud Vector Database enable semantic search over unstructured knowledge articles and call transcripts?',
    options: [
      'Indexes document chunks as high-dimensional vector embeddings, allowing similarity search combined with standard SQL/metadata filtering',
      'Converts audio files to MP3 and stores them in attachments',
      'Translates all knowledge articles to Latin',
      'Disables keyword search completely across all objects',
    ],
    correctAnswer: 0,
    explanation:
      'Data Cloud Vector Database creates and indexes vector embeddings from unstructured PDFs, emails, transcripts, and articles, supporting hybrid retrieval combining semantic similarity with structured CRM attribute filters.',
  },
  {
    id: 'sfdc-spec-005',
    type: 'single-choice',
    topic: 'Apex & Flow AI Invocable Actions',
    question: 'How can developers expose custom Apex business logic as an autonomous action callable by Agentforce agents?',
    options: [
      'Annotate the Apex method with `@InvocableMethod(label=... description=...)` with clear natural language descriptions',
      'Declare the class as `private with sharing` with no annotations',
      'Create a SOAP XML WebService endpoint only',
      'Write JavaScript in browser console tabs',
    ],
    correctAnswer: 0,
    explanation:
      'Developers expose Apex methods to Agentforce and Flow by adding the `@InvocableMethod` annotation with descriptive labels and descriptions that the reasoning engine uses to understand when and how to call the tool.',
  },
];
