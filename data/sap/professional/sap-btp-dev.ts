import { Question } from '@/types';

export const sapBtpDevQuestions: Question[] = [
  {
    id: 'sap-btp-001',
    type: 'single-choice',
    topic: 'SAP BTP Architecture & Environments',
    question: 'Which development environments are supported on SAP Business Technology Platform (SAP BTP) for custom application development?',
    options: [
      'Cloud Foundry environment, Kyma (Kubernetes) runtime, and ABAP Cloud environment',
      'Windows Server 2003 VM hosting only',
      'Bare-metal AS/400 hardware partitions',
      'Local iOS Swift playground sandbox only',
    ],
    correctAnswer: 0,
    explanation:
      'SAP BTP provides multi-cloud runtime environments including Cloud Foundry, Kyma (containerized Kubernetes native microservices), and the ABAP Cloud environment for clean core extensions.',
  },
  {
    id: 'sap-btp-002',
    type: 'single-choice',
    topic: 'SAP Cloud Application Programming Model (CAP)',
    question: 'In the SAP Cloud Application Programming Model (CAP), what format is used to define core domain data models and service definitions?',
    options: [
      'Core Data Services (CDS)',
      'XML Schema Definition (XSD) only',
      'Python Django models',
      'GraphQL mutations exclusively',
    ],
    correctAnswer: 0,
    explanation:
      'CAP uses Core Data Services (`.cds` files) as its domain-specific declarative language to model data structures, associations, security aspects, and OData/REST service exposures.',
  },
  {
    id: 'sap-btp-003',
    type: 'single-choice',
    topic: 'SAP Generative AI Hub & Joule',
    question: 'What is the role of the SAP Generative AI Hub on SAP BTP AI Core?',
    options: [
      'Provides secure access, grounding, and orchestration to leading foundation models (OpenAI, Anthropic Claude, Falcon) with enterprise data privacy',
      'Replaces the ERP general ledger completely',
      'Generates automated CSS color themes for SAP Fiori tiles',
      'Runs bitcoin mining algorithms on idle GPU clusters',
    ],
    correctAnswer: 0,
    explanation:
      'The SAP Generative AI Hub (part of SAP AI Core) offers unified API endpoints to enterprise LLMs (Anthropic Claude, Azure OpenAI, Mistral) with built-in PII masking, token governance, and grounding in SAP business data via SAP Joule.',
  },
  {
    id: 'sap-btp-004',
    type: 'single-choice',
    topic: 'SAP BTP Integration Suite',
    question: 'Which capability in SAP Integration Suite is used for asynchronous, event-driven decoupling between SAP S/4HANA and third-party systems?',
    options: [
      'SAP Event Mesh / SAP Integration Suite Advanced Event Mesh',
      'SAP GUI Scripting',
      'Direct JDBC connection strings over public internet',
      'Manual FTP flat file uploads',
    ],
    correctAnswer: 0,
    explanation:
      'SAP Event Mesh / Advanced Event Mesh enables scalable, publish-subscribe event-driven architecture based on open standards (CloudEvents) to stream business events from S/4HANA in real time.',
  },
  {
    id: 'sap-btp-005',
    type: 'single-choice',
    topic: 'SAP HANA Cloud Vector Engine',
    question: 'How does the SAP HANA Cloud Vector Engine support enterprise Retrieval-Augmented Generation (RAG)?',
    options: [
      'Stores and searches high-dimensional vector embeddings directly alongside relational business tables with cosine similarity and L2 distance',
      'Converts vector embeddings into static PDF documents',
      'Exports all vectors to external tape backup drives',
      'Restricts vector dimensions to exactly 2 dimensions (X and Y coordinates)',
    ],
    correctAnswer: 0,
    explanation:
      'SAP HANA Cloud native Vector Engine allows storing vector embeddings (`REAL_VECTOR` type) directly within relational business tables, enabling hybrid queries that join real-time ERP transaction data with semantic vector search.',
  },
];
