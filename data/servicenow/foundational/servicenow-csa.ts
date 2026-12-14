import { Question } from '@/types';

export const servicenowCsaQuestions: Question[] = [
  {
    id: 'snow-csa-001',
    type: 'single-choice',
    topic: 'CMDB & Configuration Items',
    question: 'In the ServiceNow Configuration Management Database (CMDB), which base table forms the foundation from which all Configuration Items (CIs) inherit?',
    options: [
      'cmdb_ci (Configuration Item base table)',
      'task',
      'sys_user',
      'incident',
    ],
    correctAnswer: 0,
    explanation:
      '`cmdb_ci` is the core base table for all configuration items in the ServiceNow CMDB. Hardware, servers, applications, and network devices inherit from this table.',
  },
  {
    id: 'snow-csa-002',
    type: 'single-choice',
    topic: 'User Interface & Client Scripts vs Business Rules',
    question: 'What is the fundamental difference in execution location between a Client Script and a Business Rule in ServiceNow?',
    options: [
      'Client Scripts execute in the user browser client; Business Rules execute on the server when records are queried or database operations occur',
      'Client Scripts execute only on server CPUs; Business Rules run in the user browser',
      'Both execute exclusively inside email inboxes',
      'Neither executes any JavaScript code',
    ],
    correctAnswer: 0,
    explanation:
      'Client Scripts run client-side in the browser (on onLoad, onChange, onSubmit, onCellEdit). Business Rules run server-side before or after database insert, update, delete, or query operations.',
  },
  {
    id: 'snow-csa-003',
    type: 'single-choice',
    topic: 'Update Sets & Migration',
    question: 'Which of the following customizations is captured in a standard ServiceNow Update Set?',
    options: [
      'Process configurations, Business Rules, Client Scripts, Workflows, and Table schemas',
      'New transactional data records (e.g. Incident #INC0010045, User passwords, and log files)',
      'SaaS server hardware configurations',
      'Browser cookies from client laptops',
    ],
    correctAnswer: 0,
    explanation:
      'Update Sets capture configuration metadata, schemas, scripts, workflows, and business rules, but do not capture standard transactional or operational data records (e.g., individual incident records).',
  },
  {
    id: 'snow-csa-004',
    type: 'single-choice',
    topic: 'Flow Designer & Process Automation',
    question: 'What is the primary benefit of ServiceNow Flow Designer over legacy Workflow Editor?',
    options: [
      'Natural-language declarative interface, reusable subflows and actions, integration spoke ecosystem, and simplified governance',
      'Requires writing raw assembly code for all conditions',
      'Disables all security permissions on target tables',
      'Only runs on mobile smartphones',
    ],
    correctAnswer: 0,
    explanation:
      'Flow Designer offers a modern no-code/low-code process builder with reusable triggers, actions, subflows, and pre-built IntegrationHub spokes without complex script authoring.',
  },
  {
    id: 'snow-csa-005',
    type: 'single-choice',
    topic: 'Access Control Lists (ACLs)',
    question: 'In what sequence does ServiceNow evaluate table and field Access Control Lists (ACLs) to determine whether a user can read or write a field?',
    options: [
      'Table-level ACL first -> If passed, then Field-level ACL is evaluated',
      'Field-level ACL first -> Table-level ACL is ignored completely',
      'User password complexity is checked -> All ACLs are bypassed',
      'ACLs are evaluated in random alphabetic order',
    ],
    correctAnswer: 0,
    explanation:
      'ServiceNow security evaluates table-level permissions first (e.g., `incident.*` or `incident`). If table access is granted, it then evaluates the specific field-level ACL (`incident.short_description`).',
  },
];
