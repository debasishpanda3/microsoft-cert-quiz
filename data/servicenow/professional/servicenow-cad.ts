import { Question } from '@/types';

export const servicenowCadQuestions: Question[] = [
  {
    id: 'snow-cad-001',
    type: 'single-choice',
    topic: 'Scoped Applications & Sandboxing',
    question: 'Why do developers build custom ServiceNow solutions inside a Scoped Application rather than the Global scope?',
    options: [
      'Encapsulates application assets, protects against unintended script modifications from other apps, provides namespace isolation (x_company_app), and simplifies store distribution',
      'Scoped applications run 1000x faster than global scripts by bypassing the database',
      'Scoped applications disable all access control lists completely',
      'Global scope is deprecated and deleted in new instances',
    ],
    correctAnswer: 0,
    explanation:
      'Application Scoping provides encapsulation, namespace isolation, controlled cross-scope access privileges, and modular dependency management for enterprise application development.',
  },
  {
    id: 'snow-cad-002',
    type: 'single-choice',
    topic: 'Script Includes & GlideRecordSecure',
    question: 'In server-side ServiceNow development, what is the key difference between using `GlideRecord` and `GlideRecordSecure` in a Script Include?',
    options: [
      '`GlideRecordSecure` automatically enforces the calling user ACL permissions on records and fields, while `GlideRecord` runs with elevated system rights',
      '`GlideRecordSecure` encrypts all data with TLS 1.3 before writing',
      '`GlideRecord` only works on Friday evenings',
      'There is zero difference; `GlideRecordSecure` is an alias',
    ],
    correctAnswer: 0,
    explanation:
      '`GlideRecordSecure` evaluates and enforces ACLs for the current session user during queries, inserts, and updates, ensuring security rules are respected in server scripts.',
  },
  {
    id: 'snow-cad-003',
    type: 'single-choice',
    topic: 'REST API & Scripted REST Endpoints',
    question: 'Which ServiceNow feature allows developers to author custom REST API web service endpoints with custom JSON schemas, HTTP verb routing, and OAuth authentication?',
    options: [
      'Scripted REST APIs (System Web Services)',
      'Table API with no customization',
      'SOAP WSDL import set tables only',
      'Exporting CSV files to FTP servers',
    ],
    correctAnswer: 0,
    explanation:
      'Scripted REST APIs allow developers to build tailored RESTful web services with custom request/response JSON serialization, rate limiting, and business validation.',
  },
  {
    id: 'snow-cad-004',
    type: 'single-choice',
    topic: 'Service Portal & UI Components',
    question: 'Which technology architecture powers ServiceNow Service Portal widgets?',
    options: [
      'HTML Template + Client Controller (AngularJS) + Server Script (GlideRecord) + CSS/SASS styles',
      'Adobe Flash ActionScript 3.0',
      'Direct C++ Win32 DLL invocations',
      'Pure server-side PHP templates',
    ],
    correctAnswer: 0,
    explanation:
      'Service Portal widgets are structured with an HTML template, AngularJS client-side controller, server-side data script (with `data` object), and scoped SASS/CSS styles.',
  },
  {
    id: 'snow-cad-005',
    type: 'single-choice',
    topic: 'GlideAjax & Asynchronous Client Communication',
    question: 'When communicating asynchronously from a Client Script to server-side business logic, which API pattern must be used?',
    options: [
      '`GlideAjax` with a client-callable Script Include extending `AbstractAjaxProcessor`',
      'Synchronous `new GlideRecord()` in an `onChange` client script',
      '`window.alert()` popup message loops',
      '`document.write()` directly in the DOM tree',
    ],
    correctAnswer: 0,
    explanation:
      '`GlideAjax` provides non-blocking asynchronous XMLHttpRequest communication to client-callable Script Includes extending `global.AbstractAjaxProcessor`, avoiding browser UI freezing.',
  },
];
