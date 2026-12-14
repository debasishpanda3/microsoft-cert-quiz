import { Question } from '@/types';

export const servicenowNowAssistQuestions: Question[] = [
  {
    id: 'snow-na-001',
    type: 'single-choice',
    topic: 'Now Assist Architecture & GenAI Controller',
    question: 'In the ServiceNow Washington/Xanadu releases, what is the role of the Now Assist Generative AI Controller?',
    options: [
      'Orchestrates connections, prompt formatting, PII redaction, and response evaluation across ServiceNow proprietary LLMs and third-party models (Azure OpenAI, Claude)',
      'Manages physical cooling fans in client laptops',
      'Generates printer test pages for hardware maintenance',
      'Replaces the database with local text files',
    ],
    correctAnswer: 0,
    explanation:
      'The Generative AI Controller coordinates all LLM invocations, applies safety and prompt guardrails, masks sensitive data, and routes requests across domain-specific ServiceNow LLMs and external models.',
  },
  {
    id: 'snow-na-002',
    type: 'single-choice',
    topic: 'Now Assist for IT Service Management (ITSM)',
    question: 'Which key generative AI skills are provided out-of-the-box by Now Assist for ITSM?',
    options: [
      'Incident Summarization, Resolution Notes Generation, Chat Summarization, and Search In-depth Synthesis',
      'Automatic hard drive formatting',
      'Network cable crimping simulation',
      'Printing invoice postage labels',
    ],
    correctAnswer: 0,
    explanation:
      'Now Assist for ITSM delivers automatic Incident Summarization, Resolution Notes authoring, Live Agent Chat Summarization, and Knowledge Generation directly in the Service Operations Workspace.',
  },
  {
    id: 'snow-na-003',
    type: 'single-choice',
    topic: 'Now Assist Skill Kit & Prompt Tuning',
    question: 'How do developers create tailored enterprise GenAI skills using the Now Assist Skill Kit?',
    options: [
      'Define contextual prompt templates with input mapping, select deployment contexts, and configure grounding data sources and verification rules',
      'Write raw binary hex machine code in kernel space',
      'By training a 100-billion-parameter LLM from scratch on a personal laptop',
      'By disabling all security roles in the platform',
    ],
    correctAnswer: 0,
    explanation:
      'Now Assist Skill Kit enables developers and admins to author custom generative AI skills, binding live record context and CMDB data into targeted prompt instructions with test benchmarking.',
  },
  {
    id: 'snow-na-004',
    type: 'single-choice',
    topic: 'Now Assist for Code (App Generation)',
    question: 'How does Now Assist for Code accelerate application developers in ServiceNow Studio?',
    options: [
      'Generates JavaScript/GlideScript code from plain natural language comments and explains complex script includes',
      'Translates code exclusively into COBOL 74',
      'Deletes old script includes without backup',
      'Replaces Studio with Notepad.exe',
    ],
    correctAnswer: 0,
    explanation:
      'Now Assist for Code translates natural-language instructions into syntactically valid ServiceNow server/client JavaScript, auto-completes code, and provides conversational code explanations.',
  },
  {
    id: 'snow-na-005',
    type: 'single-choice',
    topic: 'Responsible AI & Data Privacy in Now Assist',
    question: 'How does ServiceNow protect sensitive enterprise data and PII when processing requests through Now Assist LLMs?',
    options: [
      'Automated PII scrubbing and anonymization, zero data retention for model training, and strict role-based context scoping',
      'By uploading all unencrypted data to public internet chat rooms',
      'By bypassing all encryption protocols',
      'By logging all user credit card numbers into system event logs',
    ],
    correctAnswer: 0,
    explanation:
      'ServiceNow embeds enterprise data privacy filters into the GenAI Controller, scrubbing PII, enforcing user ACL boundaries so users only see answers grounded in data they have permissions to view, and maintaining zero model training retention.',
  },
];
