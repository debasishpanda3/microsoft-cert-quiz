// scripts/reorganize-data-folders.js
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'data');

const folders = [
  'anthropic/foundational',
  'anthropic/professional',
  'microsoft/foundational',
  'microsoft/professional',
  'google/foundational',
  'google/professional'
];

for (const folder of folders) {
  const fullPath = path.join(dataDir, folder);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
}

// Map existing files into the new structure
const fileMoves = [
  // Anthropic Foundational
  { src: 'anthropic-prompt-eng-questions.json', dest: 'anthropic/foundational/anthropic-prompt-eng-questions.json' },
  { src: 'anthropic-claude-api-questions.json', dest: 'anthropic/foundational/anthropic-claude-api-questions.json' },

  // Anthropic Professional
  { src: 'anthropic-mcp-spec-questions.json', dest: 'anthropic/professional/anthropic-mcp-spec-questions.json' },
  { src: 'anthropic-ai-safety-questions.json', dest: 'anthropic/professional/anthropic-ai-safety-questions.json' },
  { src: 'anthropic-agentic-arch-questions.json', dest: 'anthropic/professional/anthropic-agentic-arch-questions.json' },
  { src: 'anthropic-claude-code-questions.json', dest: 'anthropic/professional/anthropic-claude-code-questions.json' },

  // Microsoft Foundational
  { src: 'az-900-questions.json', dest: 'microsoft/foundational/az-900-questions.json' },
  { src: 'ai-900-questions.json', dest: 'microsoft/foundational/ai-900-questions.json' },
  { src: 'ab-900-questions.json', dest: 'microsoft/foundational/ab-900-questions.json' },
  { src: 'gh-300-questions.json', dest: 'microsoft/foundational/gh-300-questions.json' },

  // Microsoft Professional / Associate
  { src: 'ai-102-questions.json', dest: 'microsoft/professional/ai-102-questions.json' },
  { src: 'dp-100-questions.json', dest: 'microsoft/professional/dp-100-questions.json' },
  { src: 'dp-600-questions.json', dest: 'microsoft/professional/dp-600-questions.json' },
  { src: 'az-102-questions.json', dest: 'microsoft/professional/az-102-questions.json' },
  { src: 'az-204-questions.json', dest: 'microsoft/professional/az-204-questions.json' },
  { src: 'gh-600-questions.json', dest: 'microsoft/professional/gh-600-questions.json' },
  { src: 'gh-900-questions.json', dest: 'microsoft/professional/gh-900-questions.json' },
  { src: 'ai-050-questions.json', dest: 'microsoft/professional/ai-050-questions.json' },
  { src: 'ai-3002-questions.json', dest: 'microsoft/professional/ai-3002-questions.json' },
  { src: 'ai-3003-questions.json', dest: 'microsoft/professional/ai-3003-questions.json' },
  { src: 'ai-3004-questions.json', dest: 'microsoft/professional/ai-3004-questions.json' },
  { src: 'ai-3016-questions.json', dest: 'microsoft/professional/ai-3016-questions.json' },
  { src: 'ai-3017-questions.json', dest: 'microsoft/professional/ai-3017-questions.json' },
  { src: 'ai-3018-questions.json', dest: 'microsoft/professional/ai-3018-questions.json' },
  { src: 'ai-3019-questions.json', dest: 'microsoft/professional/ai-3019-questions.json' },
  { src: 'ai-3020-questions.json', dest: 'microsoft/professional/ai-3020-questions.json' },
  { src: 'ai-3021-questions.json', dest: 'microsoft/professional/ai-3021-questions.json' },
  { src: 'ai-3022-questions.json', dest: 'microsoft/professional/ai-3022-questions.json' },
  { src: 'ai-3023-questions.json', dest: 'microsoft/professional/ai-3023-questions.json' },
  { src: 'ai-3024-questions.json', dest: 'microsoft/professional/ai-3024-questions.json' },
  { src: 'ai-3025-questions.json', dest: 'microsoft/professional/ai-3025-questions.json' },
  { src: 'ai-3026-questions.json', dest: 'microsoft/professional/ai-3026-questions.json' },
  { src: 'ai-3027-questions.json', dest: 'microsoft/professional/ai-3027-questions.json' },
  { src: 'ai-3028-questions.json', dest: 'microsoft/professional/ai-3028-questions.json' },
  { src: 'ai-3029-questions.json', dest: 'microsoft/professional/ai-3029-questions.json' },
  { src: 'ai-3030-questions.json', dest: 'microsoft/professional/ai-3030-questions.json' },
  { src: 'ai-3031-questions.json', dest: 'microsoft/professional/ai-3031-questions.json' },
  { src: 'ai-3032-questions.json', dest: 'microsoft/professional/ai-3032-questions.json' },
];

for (const { src, dest } of fileMoves) {
  const srcPath = path.join(dataDir, src);
  const destPath = path.join(dataDir, dest);
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, destPath);
  }
}

// ── Google Cloud Exams ───────────────────────────────────────────────────────
const googleExams = [
  // Foundational
  {
    path: 'google/foundational/gcp-digital-leader-questions.json',
    data: {
      certificationId: 'gcp-digital-leader',
      title: 'Google Cloud Digital Leader',
      questions: [
        {
          id: 'gcp-dl-001',
          question: 'Which Google Cloud service provides fully managed data warehousing for SQL analytics at petabyte scale?',
          type: 'single-choice',
          options: [
            'BigQuery',
            'Cloud Spanner',
            'Cloud SQL',
            'Cloud Bigtable'
          ],
          correctAnswer: 0,
          explanation: 'BigQuery is Google Cloud\'s serverless, highly scalable, and cost-effective multi-cloud data warehouse designed for business agility and SQL analytics.',
          topic: 'Google Cloud Data & Analytics',
          source: 'static'
        },
        {
          id: 'gcp-dl-002',
          question: 'What is the primary benefit of Google Cloud Anthos (now GKE Enterprise)?',
          type: 'single-choice',
          options: [
            'Consistent multi-cloud and hybrid application management across on-premises, AWS, Azure, and Google Cloud',
            'Automated domain name registration',
            'Replacing all Ethernet cables in datacenters',
            'Sending SMS alerts to mobile phones'
          ],
          correctAnswer: 0,
          explanation: 'GKE Enterprise / Anthos provides a unified management platform for deploying and running Kubernetes clusters across Google Cloud, on-premises, and other clouds.',
          topic: 'Hybrid & Multi-Cloud',
          source: 'static'
        }
      ]
    }
  },
  // Professional
  {
    path: 'google/professional/gcp-ml-engineer-questions.json',
    data: {
      certificationId: 'gcp-ml-engineer',
      title: 'Google Cloud Professional Machine Learning Engineer',
      questions: [
        {
          id: 'gcp-mle-001',
          question: 'Which Google Cloud Vertex AI feature provides a unified managed platform to train, tune, and deploy foundation models like Gemini?',
          type: 'single-choice',
          options: [
            'Vertex AI Model Garden & Vertex AI Studio',
            'Cloud Functions Gen 1',
            'Compute Engine basic VM',
            'Google Workspace Docs'
          ],
          correctAnswer: 0,
          explanation: 'Vertex AI Model Garden and Vertex AI Studio provide enterprise tools to discover, customize, prompt, tune, and deploy Gemini and open models.',
          topic: 'Vertex AI & Generative AI',
          source: 'static'
        },
        {
          id: 'gcp-mle-002',
          question: 'What is Vertex AI Vector Search (formerly Matching Engine)?',
          type: 'single-choice',
          options: [
            'A hyperscale vector database service delivering sub-millisecond similarity search across billions of dense embeddings with ScaNN algorithm',
            'A text spell checker for Gmail',
            'A spreadsheet formula engine',
            'A DNS resolution service'
          ],
          correctAnswer: 0,
          explanation: 'Vertex AI Vector Search is Google\'s vector database utilizing ScaNN algorithm for high-speed similarity search in RAG and recommendation systems.',
          topic: 'Vector Search & Embeddings',
          source: 'static'
        }
      ]
    }
  },
  {
    path: 'google/professional/gcp-cloud-architect-questions.json',
    data: {
      certificationId: 'gcp-cloud-architect',
      title: 'Google Cloud Professional Cloud Architect',
      questions: [
        {
          id: 'gcp-pca-001',
          question: 'Which Google Cloud database is a globally distributed, strongly consistent relational database with 99.999% SLA availability?',
          type: 'single-choice',
          options: [
            'Cloud Spanner',
            'Cloud SQL MySQL',
            'Firestore',
            'Cloud Storage'
          ],
          correctAnswer: 0,
          explanation: 'Cloud Spanner combines the benefits of relational database structure with non-relational horizontal scale, providing global ACID transactions and 99.999% SLA.',
          topic: 'Cloud Architecture & Databases',
          source: 'static'
        }
      ]
    }
  }
];

for (const gExam of googleExams) {
  const gPath = path.join(dataDir, gExam.path);
  fs.writeFileSync(gPath, JSON.stringify(gExam.data, null, 2), 'utf-8');
}

console.log('✔ Reorganized data folder into {anthropic,microsoft,google}/{foundational,professional}/ successfully!');
