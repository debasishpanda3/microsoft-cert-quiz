import { Question } from '@/types';

export const ibmWatsonxAssocQuestions: Question[] = [
  {
    id: 'ibm-wx-001',
    type: 'single-choice',
    topic: 'IBM watsonx.ai & Granite Models',
    question: 'What is the primary distinction of IBM Granite foundation models in watsonx.ai for enterprise deployment?',
    options: [
      'Enterprise-grade foundation models trained on trusted, filtered business datasets with full IP indemnification and transparent data lineage',
      'Models that only process CSV text files under 10KB',
      'Models requiring daily GPU reboot cycles',
      'Proprietary closed binaries with undisclosed training data sources',
    ],
    correctAnswer: 0,
    explanation:
      'IBM Granite models are open, enterprise-focused foundation models trained on strictly vetted enterprise data (code, finance, language), backed by full IBM intellectual property indemnification.',
  },
  {
    id: 'ibm-wx-002',
    type: 'single-choice',
    topic: 'Prompt Lab & Inference',
    question: 'Which tool in IBM watsonx.ai allows data scientists to compare model parameters (temperature, top_p, top_k, repetition penalty) side-by-side across multiple foundation models?',
    options: [
      'watsonx.ai Prompt Lab (Freeform, Structured, and Chat modes)',
      'IBM SPSS Modeler Legacy',
      'DB2 Control Center',
      'WebSphere Application Server Console',
    ],
    correctAnswer: 0,
    explanation:
      'The Prompt Lab in watsonx.ai provides side-by-side prompt engineering, variable substitution, parameter tuning (temperature, decoding algorithms), and Python SDK code export.',
  },
  {
    id: 'ibm-wx-003',
    type: 'single-choice',
    topic: 'Tuning Studio (PEFT & LoRA)',
    question: 'How does the watsonx.ai Tuning Studio allow organizations to customize foundation models efficiently without massive GPU compute clusters?',
    options: [
      'Parameter-Efficient Fine-Tuning (PEFT) and Prompt Tuning techniques that train a small adapter matrix while keeping base model weights frozen',
      'By converting models into pure HTML strings',
      'By retraining all 70 billion parameters from scratch every night',
      'By running models on local smartphone chips only',
    ],
    correctAnswer: 0,
    explanation:
      'Tuning Studio supports parameter-efficient tuning methods (such as prompt tuning and LoRA) to train lightweight adapter weights for specific domains at a fraction of full-training compute cost.',
  },
  {
    id: 'ibm-wx-004',
    type: 'single-choice',
    topic: 'watsonx.data Lakehouse Integration',
    question: 'Which open-source table format and query engine powers the hybrid multicloud lakehouse in IBM watsonx.data?',
    options: [
      'Apache Iceberg open table format with Presto / Trino distributed query engines',
      'Microsoft Access MDB files',
      'MySQL MyISAM engine',
      'Apache CouchDB exclusively',
    ],
    correctAnswer: 0,
    explanation:
      'IBM watsonx.data is built on open technologies: Apache Iceberg table format, Presto/Trino SQL query engines, and Apache Spark for low-cost, high-performance hybrid data lakehouse analytics.',
  },
  {
    id: 'ibm-wx-005',
    type: 'single-choice',
    topic: 'Retrieval-Augmented Generation (RAG) in watsonx',
    question: 'When implementing RAG on watsonx.ai, which vector database integration provides high-throughput similarity search over enterprise embeddings?',
    options: [
      'watsonx.data vector embeddings with Milvus / Elasticsearch integrations',
      'Direct sequential grep on flat log files',
      'Storing vectors in browser local storage',
      'Converting embeddings into ASCII art',
    ],
    correctAnswer: 0,
    explanation:
      'watsonx.ai seamlessly connects to scalable vector search engines like Milvus and Elasticsearch in watsonx.data to index chunked enterprise documents and retrieve top-K relevant passages.',
  },
];
