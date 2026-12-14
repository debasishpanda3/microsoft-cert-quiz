import { Question } from '@/types';

export const databricksGenAiEngineerQuestions: Question[] = [
  {
    id: 'db-genai-001',
    type: 'single-choice',
    topic: 'Databricks Mosaic AI Vector Search',
    question: 'How does Databricks Vector Search automatically keep vector embeddings synchronized with newly appended records in a Delta Lake table?',
    options: [
      'Delta Sync Index pipelines continuously listen to Delta Change Data Feed (CDF) and update embeddings automatically',
      'Engineers must run a daily cron job that truncates and rebuilds the whole vector index',
      'Vector Search only indexes static CSV files uploaded to DBFS',
      'Spark Structured Streaming is unsupported with Vector Search',
    ],
    correctAnswer: 0,
    explanation:
      'Databricks Vector Search Delta Sync Indexes integrate directly with Delta Lake Change Data Feed (CDF) to automatically and incrementally compute embeddings and sync updates without full index re-computations.',
  },
  {
    id: 'db-genai-002',
    type: 'single-choice',
    topic: 'Databricks Model Serving',
    question: 'Which capability allows serving open-source foundation models (e.g. Llama-3, DBRX, Mistral) on Databricks with pay-per-token pricing and autoscaling to zero?',
    options: [
      'Foundation Model APIs (Pay-per-token Serverless Model Serving)',
      'Classic Spark Driver Node REST endpoints',
      'DBFS Mounted Flask Webservers',
      'Databricks Repos Webhooks',
    ],
    correctAnswer: 0,
    explanation:
      'Databricks Foundation Model APIs provide fully managed, serverless, pay-per-token model serving with SLA guarantees, automated scale-to-zero, and zero infrastructure configuration.',
  },
  {
    id: 'db-genai-003',
    type: 'single-choice',
    topic: 'MLflow 2.x LLM Evaluation',
    question: 'In MLflow 2.x Evaluate, which component enables automated assessment of RAG systems on toxicity, answer relevance, and faithfulness using LLM-as-a-judge?',
    options: [
      'mlflow.evaluate() with predefined LLM evaluation metrics and judges',
      'mlflow.autolog() for scikit-learn only',
      'mlflow.pyfunc.load_model()',
      'mlflow.models.signature',
    ],
    correctAnswer: 0,
    explanation:
      '`mlflow.evaluate()` supports automated LLM-as-a-judge metrics (including faithfulness, answer relevance, and toxicity) to benchmark GenAI pipelines and RAG architectures at scale.',
  },
  {
    id: 'db-genai-004',
    type: 'single-choice',
    topic: 'RAG Architecture & Chunking',
    question: 'Why is recursive character chunking with overlap (e.g., chunk size 1000 tokens, overlap 200 tokens) preferred for enterprise document indexing in RAG?',
    options: [
      'Preserves semantic context across chunk boundaries while preventing abrupt sentence truncation',
      'Reduces the total size of the vector database by 90%',
      'Eliminates the need for any embedding model',
      'Ensures documents are stored strictly in uppercase format',
    ],
    correctAnswer: 0,
    explanation:
      'Recursive chunking with context overlap ensures that key contextual information bridging paragraph or sentence boundaries is not lost during embedding vector retrieval.',
  },
  {
    id: 'db-genai-005',
    type: 'single-choice',
    topic: 'Mosaic AI Agent Framework',
    question: 'Which feature in Databricks Mosaic AI allows developers to deploy multi-turn conversational agents with built-in MLflow Tracing and evaluation review apps?',
    options: [
      'Databricks Mosaic AI Agent Framework & Review App',
      'Databricks SQL Alerts',
      'Delta Live Tables Expectation constraints',
      'Cluster Event Logs',
    ],
    correctAnswer: 0,
    explanation:
      'The Mosaic AI Agent Framework provides an end-to-end SDK for authoring RAG agents, capturing detailed trace telemetry in MLflow Tracing, and deploying an interactive Review App for domain expert feedback.',
  },
  {
    id: 'db-genai-006',
    type: 'single-choice',
    topic: 'Unity Catalog AI Governance',
    question: 'In Databricks Unity Catalog, how are registered foundation models and MLflow models secured across multiple enterprise business units?',
    options: [
      'Using 3-level namespace `catalog.schema.model_name` with standard SQL `GRANT / REVOKE` access control and lineage tracking',
      'By placing models into public S3 buckets without IAM roles',
      'Through local file permissions on individual worker nodes',
      'By hardcoding API keys in notebook cells',
    ],
    correctAnswer: 0,
    explanation:
      'Models in Unity Catalog are governed under `catalog.schema.model_name` with fine-grained SQL access controls (`GRANT EXECUTE ON MODEL...`), centralized auditing, and end-to-end data lineage from Delta source tables to model endpoints.',
  },
  {
    id: 'db-genai-007',
    type: 'single-choice',
    topic: 'Fine-Tuning Foundation Models',
    question: 'When should an enterprise choose Parameter-Efficient Fine-Tuning (PEFT / LoRA) on Databricks over pure Retrieval-Augmented Generation (RAG)?',
    options: [
      'When teaching the model a specific niche domain vocabulary, formatting style, or proprietary coding syntax rather than dynamic facts',
      'When real-time information retrieval from live databases is strictly required',
      'When you have zero labeled training dataset examples',
      'When you want to minimize training compute costs to exactly $0.00',
    ],
    correctAnswer: 0,
    explanation:
      'LoRA/PEFT fine-tuning is ideal for teaching an LLM domain-specific style, tone, structured output syntax, and specialized task nuances, whereas RAG is best for grounding answers in up-to-date dynamic facts.',
  },
  {
    id: 'db-genai-008',
    type: 'single-choice',
    topic: 'Guardrails & Safety in Databricks AI',
    question: 'Which layer in Databricks Model Serving allows filtering toxic prompts, detecting PII, and preventing prompt injection attacks before requests reach the LLM?',
    options: [
      'Mosaic AI Guardrails & System Prompts',
      'Delta Lake Z-Order indexing',
      'DBFS Root Mounting',
      'Spark UI Executor metrics',
    ],
    correctAnswer: 0,
    explanation:
      'Mosaic AI Guardrails inspect incoming user prompts and outgoing model responses for PII leaks, toxicity, and prompt injection attacks with automated safety enforcement.',
  },
];
