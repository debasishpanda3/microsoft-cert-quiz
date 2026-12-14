import { Question } from '@/types';

export const salesforceAdminQuestions: Question[] = [
  {
    id: 'sfdc-adm-001',
    type: 'single-choice',
    topic: 'Security & Access (Sharing Model)',
    question: 'In Salesforce object security, if the Organization-Wide Default (OWD) for an object is set to "Private", how can an administrator grant read access to a specific group of users?',
    options: [
      'Using Criteria-based or Owner-based Sharing Rules, Permission Sets, or Manual Sharing',
      'By changing the user passwords to identical values',
      'By turning off profile logins',
      'By deleting all other user accounts in the org',
    ],
    correctAnswer: 0,
    explanation:
      'When OWD is Private, record access can be opened up using Role Hierarchy, Sharing Rules, Permission Sets/Object Permissions, and Manual Sharing.',
  },
  {
    id: 'sfdc-adm-002',
    type: 'single-choice',
    topic: 'Automation with Salesforce Flow',
    question: 'Which Salesforce automation tool is recommended by Salesforce for all new record-triggered, screen-based, and scheduled automations?',
    options: [
      'Salesforce Flow (Flow Builder)',
      'Workflow Rules (Legacy)',
      'Process Builder (Legacy)',
      'Visualforce Controllers',
    ],
    correctAnswer: 0,
    explanation:
      'Salesforce Flow is the standard declarative automation solution, replacing legacy Workflow Rules and Process Builder for record-triggered, screen, schedule, and autolaunched flows.',
  },
  {
    id: 'sfdc-adm-003',
    type: 'single-choice',
    topic: 'Data Management & Relationships',
    question: 'What happens to child records when a parent record is deleted in a Master-Detail relationship versus a Lookup relationship?',
    options: [
      'Master-Detail: Child records are cascade-deleted automatically; Lookup: Child records remain intact (lookup field can be cleared)',
      'Lookup: Child records are permanently deleted; Master-Detail: Child records are unaffected',
      'Both relationships always delete the entire database table',
      'Neither relationship allows deleting parent records under any condition',
    ],
    correctAnswer: 0,
    explanation:
      'In a Master-Detail relationship, deleting the master record automatically cascades and deletes all detail records. In a Lookup relationship, child records remain intact.',
  },
  {
    id: 'sfdc-adm-004',
    type: 'single-choice',
    topic: 'Validation Rules & Formula Fields',
    question: 'When a user attempts to save a record in Salesforce, in which sequence are Validation Rules executed relative to Assignment Rules and Triggers?',
    options: [
      'System validation & custom validation rules execute before workflow/flow updates and before commit to database',
      'Validation rules execute only after records are permanently committed to storage',
      'Validation rules execute only on Sundays during maintenance',
      'Validation rules execute only on deleted records',
    ],
    correctAnswer: 0,
    explanation:
      'Salesforce order of execution evaluates system validation rules and custom validation rules before executing Flows, Triggers, and database commits.',
  },
  {
    id: 'sfdc-adm-005',
    type: 'single-choice',
    topic: 'Reports & Dashboards',
    question: 'Which report format in Salesforce allows grouping data by both rows and columns (e.g. Sales Rep by Fiscal Quarter)?',
    options: [
      'Matrix Report',
      'Tabular Report',
      'Summary Report',
      'Joined Report without groupings',
    ],
    correctAnswer: 0,
    explanation:
      'A Matrix report allows data to be summarized by two dimensions simultaneously (grouped by rows and grouped by columns).',
  },
];
