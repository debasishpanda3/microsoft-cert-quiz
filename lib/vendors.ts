/**
 * lib/vendors.ts
 *
 * Catalog of certification vendors and how many exams each publishes (the full vendor list from
 * ExamTopics). This is reference data only: a vendor "has quizzes here" when at least one exam in
 * lib/exam-registry.ts belongs to one of the registry categories listed in VENDOR_CATEGORIES.
 * Pure functions, no React, safe to import from client and server code.
 */
import { ALL_EXAMS, type ExamCategory, type ExamMeta } from './exam-registry';

export interface Vendor {
  name: string;
  /** Number of exams the vendor publishes; undefined when the source list gave no count. */
  examCount?: number;
}

/** [name, examCount?] — kept as tuples so the 200+ rows stay compact. */
const VENDOR_ROWS: ReadonlyArray<readonly [string, number?]> = [
  ['A10 Networks', 1], ['AACN', 1], ['AAFM India', 2], ['AAPC', 2], ['ABA', 2], ['ACAMS', 5],
  ['ACFE', 7], ['ACMP', 1], ['ACSM', 2], ['AHIMA', 3], ['AHIP', 4], ['AHLEI', 1], ['AICPA', 1],
  ['AIWMI', 1], ['Alcatel-Lucent', 8], ['Alibaba', 3], ['Amazon', 30], ['AndroidATC', 3],
  ['Anthropic', 5], ['API', 2], ['APICS', 4], ['Appian', 5], ['Apple', 8], ['APSE', 1],
  ['ARDMS', 1], ['Arista', 1], ['Aruba', 2], ['ASIS', 4], ['ASQ', 8], ['Atlassian', 4],
  ['Autodesk', 1], ['Avaya', 49], ['AVIXA', 1], ['Axis Communications', 2], ['BACB', 2],
  ['BCS', 7], ['BICSI', 2], ['Blockchain', 4], ['Blue Coat', 2], ['Blue Prism', 7],
  ['Brightest', 1], ['Canadian Securities Institute', 3], ['CA Technologies', 1], ['CDMP', 3],
  ['Certinia', 1], ['Certiport', 1], ['CertNexus', 3], ['Checkpoint', 23], ['C++ Institute', 2],
  ['CIPS', 5], ['Cisco', 212], ['CISI', 1], ['Citrix', 18], ['CIW', 6], ['Cloudera', 2],
  ['CMAA', 1], ['CNCF', 2], ['Cohesity', 3], ['CompTIA', 56], ['Confluent', 2],
  ['CrowdStrike', 8], ['CSA', 3], ['CWNP', 15], ['Cyber AB', 2], ['CyberArk', 11],
  ['Databricks', 8], ['Datadog', 1], ['Dell', 87], ['DMI', 1], ['DSCI', 2], ['ECCouncil', 32],
  ['Elastic'], ['English Test Preparation', 4], ['Esri', 1], ['Exin', 20], ['F5', 9],
  ['FileMaker', 1], ['FINRA', 4], ['Fortinet', 109], ['FSMTB'], ['GAQM', 9], ['GARP', 2],
  ['Genesys', 14], ['GIAC', 17], ['GitHub', 2], ['GMAC', 1], ['Google', 29], ['GSDC', 2],
  ['Guidance Software', 2], ['Guidewire', 2], ['HAAD', 1], ['HashiCorp', 4],
  ['HCL Software Academy', 3], ['Hitachi', 4], ['HP', 93], ['HRCI', 5], ['Huawei', 66],
  ['IAAP', 1], ['IAPP', 7], ['IBM', 112], ['ICF', 1], ['IFPUG', 1], ['IIA', 7], ['IIBA', 6],
  ['IICA', 1], ['IKM', 1], ['Infor', 2], ['ISA', 4], ['Isaca', 16], ['iSAQB', 1], ['ISC', 8],
  ['ISM', 1], ['iSQI', 3], ['ISTQB', 22], ['ITIL', 26], ['Juniper', 71], ['Lenovo', 1],
  ['Linux Foundation', 7], ['LPI', 17], ['Magento', 5], ['McAfee', 3], ['Microsoft', 237],
  ['Mirantis', 1], ['MongoDB', 3], ['MRCPUK', 1], ['Mulesoft', 5], ['NACVA', 1], ['NADCA', 1],
  ['NASM', 1], ['nCino', 1], ['NCMA', 1], ['Netapp', 36], ['Netskope', 3], ['NFPA', 1], ['NI', 1],
  ['NMIMS', 1], ['NMLS', 1], ['Nokia', 13], ['Novell', 2], ['Nutanix', 17], ['NVIDIA', 8],
  ['OCEG', 2], ['Omnissa', 2], ['OMSB', 1], ['Palo Alto Networks', 29], ['Payroll', 1],
  ['PECB', 14], ['Pegasystems', 23], ['PEOPLECERT', 5], ['PMI', 13], ['PRINCE2', 8], ['PRMIA', 1],
  ['Proofpoint', 2], ['Pure Storage', 2], ['Python Institute', 5], ['QlikView', 6], ['RedHat', 3],
  ['Riverbed', 6], ['RUCKUS Networks', 2], ['SailPoint', 2], ['Salesforce', 77], ['SANS', 1],
  ['SAP', 62], ['SAS Institute', 6], ['Scaled Agile', 6], ['Scrum', 6], ['Scrum Alliance', 1],
  ['SDFM', 3], ['SDI', 1], ['SecOps Group', 1], ['ServiceNow', 22], ['SHRM', 1], ['Sitecore', 1],
  ['Six Sigma', 8], ['Slack', 1], ['SNIA', 2], ['Snowflake', 11], ['SOA', 5], ['SolarWinds', 5],
  ['Splunk', 15], ['Symantec', 11], ['Tableau', 3], ['Talend', 2], ['Teradata', 2],
  ['Test Prep', 68], ['The Open Group', 13], ['Tibco', 2], ['UiPath', 15], ['USGBC', 1],
  ['Veeam', 5], ['Veritas', 13], ['Versa Networks', 3], ['Vmedu', 1], ['VMware', 96],
  ['WatchGuard', 2], ['WGU University', 1], ['Wireshark', 1], ['Workday', 12],
  ['WorldatWork', 3], ['Zend', 2], ['Zscaler', 2],
];

export const VENDORS: readonly Vendor[] = VENDOR_ROWS.map(([name, examCount]) => ({ name, examCount }));

/** Which registry categories belong to a vendor (only vendors with quizzes here appear). */
export const VENDOR_CATEGORIES: Readonly<Record<string, readonly ExamCategory[]>> = {
  Amazon: ['AWS Cloud'],
  Anthropic: ['Anthropic Claude & MCP'],
  CompTIA: ['CompTIA & Security'],
  Databricks: ['Databricks & Lakehouse'],
  GitHub: ['GitHub & Security'],
  Google: ['Google Cloud'],
  Microsoft: ['Azure AI & GenAI', 'Azure Core & Developer', 'Power Platform'],
  Salesforce: ['Salesforce CRM & AI'],
  SAP: ['SAP Enterprise ERP'],
  ServiceNow: ['ServiceNow Cloud Platform'],
};

export interface VendorEntry {
  name: string;
  examCount?: number;
  /** Exams from the registry that can be practised here. */
  exams: ExamMeta[];
}

/** Vendors joined with the exams available in this app, sorted alphabetically (case-insensitive). */
export function getVendorEntries(exams: ExamMeta[] = ALL_EXAMS): VendorEntry[] {
  return VENDORS.map((v) => {
    const categories = VENDOR_CATEGORIES[v.name] ?? [];
    return {
      name: v.name,
      examCount: v.examCount,
      exams: exams.filter((e) => categories.includes(e.category)),
    };
  }).sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
}
