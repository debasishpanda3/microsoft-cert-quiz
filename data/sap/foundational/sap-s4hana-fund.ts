import { Question } from '@/types';

export const sapS4HanaFundQuestions: Question[] = [
  {
    id: 'sap-s4-001',
    type: 'single-choice',
    topic: 'SAP S/4HANA Architecture & In-Memory Database',
    question: 'What is the primary architectural innovation of SAP S/4HANA compared to legacy SAP ECC 6.0?',
    options: [
      'In-memory columnar computing with SAP HANA, simplified universal journal (ACDOCA), and elimination of aggregate tables',
      'Replacement of ABAP with PHP scripting',
      'Removal of all relational database table schemas',
      'Running exclusively on mainframe hardware',
    ],
    correctAnswer: 0,
    explanation:
      'SAP S/4HANA is built natively on the SAP HANA in-memory database, consolidating financial line items into the Universal Journal (table `ACDOCA`) and eliminating redundant aggregate/index tables for real-time reporting.',
  },
  {
    id: 'sap-s4-002',
    type: 'single-choice',
    topic: 'SAP Fiori User Experience',
    question: 'Which design paradigm and frontend technology powers the modern SAP Fiori user interface in S/4HANA?',
    options: [
      'Role-based, responsive design built on SAPUI5 (HTML5/JavaScript) and OData services',
      'Adobe Flash Player animations',
      'Java Applets running in Internet Explorer',
      'Native C++ desktop thick-client binaries only',
    ],
    correctAnswer: 0,
    explanation:
      'SAP Fiori provides a role-based, responsive, and intuitive UX built on the SAPUI5 framework and open web standards consuming backend OData REST services.',
  },
  {
    id: 'sap-s4-003',
    type: 'single-choice',
    topic: 'SAP S/4HANA Universal Journal (ACDOCA)',
    question: 'Which key SAP business components are unified into the ACDOCA table in SAP S/4HANA?',
    options: [
      'General Ledger (FI-GL), Asset Accounting (FI-AA), Controlling (CO), and Material Ledger (CO-PA)',
      'Human Resources (HR) and SuccessFactors only',
      'Apache Kafka and Cassandra cluster configs',
      'ABAP source code and compiler binaries',
    ],
    correctAnswer: 0,
    explanation:
      'The Universal Journal (`ACDOCA`) combines Financial Accounting (FI-GL, FI-AA), Management Accounting (CO), and Profitability/Material Ledger into a single source of financial truth.',
  },
  {
    id: 'sap-s4-004',
    type: 'single-choice',
    topic: 'SAP Activate Methodology',
    question: 'What are the sequential phases of the SAP Activate implementation methodology?',
    options: [
      'Discover -> Prepare -> Explore -> Realize -> Deploy -> Run',
      'Initiate -> Plan -> Code -> Test -> Release',
      'Sprint 1 -> Sprint 2 -> Sprint 3 -> Deploy',
      'Define -> Measure -> Analyze -> Improve -> Control',
    ],
    correctAnswer: 0,
    explanation:
      'SAP Activate standardizes cloud and on-premise implementations across 6 defined phases: Discover, Prepare, Explore, Realize, Deploy, and Run, utilizing Fit-to-Standard workshops.',
  },
  {
    id: 'sap-s4-005',
    type: 'single-choice',
    topic: 'Clean Core Strategy',
    question: 'What is the primary objective of the SAP "Clean Core" architectural principle?',
    options: [
      'Keeping standard ERP core software un-modified by building extensions on SAP BTP using public APIs and event mesh',
      'Deleting all historical customer invoice records every quarter',
      'Stopping all background batch jobs at midnight',
      'Using only command-line terminals without graphical user interfaces',
    ],
    correctAnswer: 0,
    explanation:
      'The SAP Clean Core strategy enforces zero modifications to the standard ERP core, implementing custom extensions and integrations on SAP Business Technology Platform (SAP BTP) via released APIs to ensure seamless, automated cloud upgrades.',
  },
];
