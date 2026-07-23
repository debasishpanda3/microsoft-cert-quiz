'use client';

import { useState, useEffect } from 'react';
import {
  BookOpen, Zap, Database, Globe, Shield, Cloud, BarChart3,
  Bot, Layers, Settings, ExternalLink, Network, Eye, Lock,
  DollarSign, Server, Cpu, ChevronLeft, ChevronRight,
  GitBranch, Code2, Terminal, GitMerge, Package,
} from 'lucide-react';
import type { MSLearnModule } from '@/lib/ms-learn-client';

type Tab = 'az-900' | 'ab-900' | 'az-102' | 'az-204' | 'gh-300' | 'gh-600' | 'gh-900';

interface CheatsheetItem {
  term: string;
  definition: string;
}

interface CheatsheetSection {
  icon: React.ReactNode;
  title: string;
  learnUrl: string;
  items: CheatsheetItem[];
}

interface ExamDomain {
  name: string;
  weight: string;
}

interface ExamMeta {
  code: string;
  title: string;
  passingScore: number;
  questionCount: string;
  duration: string;
  learnPath: string;
  domains: ExamDomain[];
}

// ─── AZ-900 ──────────────────────────────────────────────────────────────────

const az900Meta: ExamMeta = {
  code: 'AZ-900',
  title: 'Microsoft Azure Fundamentals',
  passingScore: 700,
  questionCount: '40–60',
  duration: '45 minutes',
  learnPath: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-fundamentals/',
  domains: [
    { name: 'Describe cloud concepts', weight: '25–30%' },
    { name: 'Describe Azure architecture and services', weight: '35–40%' },
    { name: 'Describe Azure management and governance', weight: '30–35%' },
  ],
};

const az900Sections: CheatsheetSection[] = [
  {
    icon: <Cloud className="h-5 w-5" />,
    title: 'Cloud Concepts',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/describe-cloud-compute/',
    items: [
      { term: 'Cloud Computing', definition: 'Delivery of computing services (servers, storage, databases, networking, software) over the internet on a pay-as-you-go basis.' },
      { term: 'IaaS', definition: 'Infrastructure as a Service — rent virtualized hardware (VMs, storage, networking). You manage OS, runtime, apps, and data. Most flexibility.' },
      { term: 'PaaS', definition: 'Platform as a Service — provider manages OS, runtime, and middleware. You manage only apps and data. Ideal for developers.' },
      { term: 'SaaS', definition: 'Software as a Service — fully managed software accessed via browser (e.g. Microsoft 365, Dynamics 365). Provider manages everything.' },
      { term: 'Shared Responsibility Model', definition: 'Security responsibilities split between cloud provider and customer. IaaS = most customer responsibility; SaaS = least.' },
      { term: 'Public Cloud', definition: 'Resources owned and operated by a third-party provider (Azure) and shared over the public internet.' },
      { term: 'Private Cloud', definition: 'Cloud infrastructure operated solely for one organization, on-premises or hosted externally.' },
      { term: 'Hybrid Cloud', definition: 'Combines public and private clouds, allowing data and apps to move between them.' },
      { term: 'High Availability', definition: 'Ability to remain operational during failures; measured as uptime SLA (e.g. 99.9% = ~8.7 hrs downtime/yr).' },
      { term: 'Fault Tolerance', definition: 'System continues operating correctly even if some components fail.' },
      { term: 'Scalability', definition: 'Ability to handle increased load. Vertical = bigger VM. Horizontal = more VMs (scale out).' },
      { term: 'Elasticity', definition: 'Automatically scaling resources up or down based on real-time demand.' },
      { term: 'Agility', definition: 'Rapidly provision and de-provision resources to meet changing business needs.' },
      { term: 'Disaster Recovery', definition: 'Ability to restore operations after a catastrophic failure; defined by RPO and RTO.' },
      { term: 'CapEx vs OpEx', definition: 'CapEx = upfront capital expenditure (on-prem hardware). OpEx = ongoing operational costs (cloud pay-as-you-go). Cloud shifts to OpEx.' },
      { term: 'Consumption-based model', definition: 'Pay only for what you use — no upfront costs, stop paying when you stop using. Aligned with OpEx.' },
    ],
  },
  {
    icon: <Globe className="h-5 w-5" />,
    title: 'Azure Architecture & Infrastructure',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/describe-azure-infrastructure/',
    items: [
      { term: 'Region', definition: 'A geographical area containing one or more datacenters connected by a low-latency network (e.g. East US, West Europe, Southeast Asia).' },
      { term: 'Sovereign Region', definition: 'Isolated Azure region operated by a separate entity for compliance (e.g. Azure Government, Azure China).' },
      { term: 'Availability Zone', definition: 'Physically separate datacenters within a region — independent power, cooling, and networking. Min 3 zones per region.' },
      { term: 'Region Pair', definition: 'Two Azure regions in the same geography paired for disaster recovery. Updates rolled out one region at a time.' },
      { term: 'Resource Group', definition: 'A logical container for grouping related Azure resources. Resources in a group share the same lifecycle.' },
      { term: 'Subscription', definition: 'An agreement with Microsoft to use Azure services. Serves as billing boundary and access control boundary.' },
      { term: 'Management Group', definition: 'Containers for organizing multiple subscriptions. Policies and RBAC applied here cascade to all child subscriptions.' },
      { term: 'Azure Resource Manager (ARM)', definition: 'The deployment and management layer for Azure. All operations (portal, CLI, SDK) go through ARM. Enables IaC via ARM templates or Bicep.' },
      { term: 'ARM Templates', definition: 'JSON files that declaratively define Azure resources to deploy — Infrastructure as Code (IaC).' },
      { term: 'Azure Arc', definition: 'Extends Azure management to servers, Kubernetes clusters, and databases running outside Azure (on-prem or other clouds).' },
      { term: 'Azure VMware Solution', definition: 'Run VMware workloads natively in Azure with full VMware compatibility — lift-and-shift migration path.' },
    ],
  },
  {
    icon: <Cpu className="h-5 w-5" />,
    title: 'Compute Services',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/describe-azure-compute-networking-services/',
    items: [
      { term: 'Azure Virtual Machines (VMs)', definition: 'IaaS compute — run Windows or Linux VMs in the cloud. Full control over OS and configuration.' },
      { term: 'VM Scale Sets', definition: 'Automatically deploy and manage a group of identical VMs that scale up or down based on demand or schedule.' },
      { term: 'Azure App Service', definition: 'PaaS for hosting web apps, REST APIs, and mobile backends. Supports .NET, Node.js, Python, Java, PHP, Ruby.' },
      { term: 'Azure Functions', definition: 'Serverless compute — run event-triggered code without managing infrastructure. Pay per execution (consumption plan).' },
      { term: 'Azure Container Instances (ACI)', definition: 'Fastest way to run a container in Azure without managing VMs or orchestration.' },
      { term: 'Azure Kubernetes Service (AKS)', definition: 'Managed Kubernetes service for orchestrating containerized applications at scale.' },
      { term: 'Azure Virtual Desktop', definition: 'Cloud-hosted desktop and app virtualization — stream Windows desktop to any device.' },
      { term: 'Azure Batch', definition: 'Cloud-scale job scheduling for large-scale parallel and HPC (High Performance Computing) workloads.' },
    ],
  },
  {
    icon: <Network className="h-5 w-5" />,
    title: 'Networking Services',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/describe-azure-compute-networking-services/',
    items: [
      { term: 'Azure Virtual Network (VNet)', definition: 'Isolated private network in Azure. Enables secure communication between Azure resources, internet, and on-prem networks.' },
      { term: 'Subnet', definition: 'A segment within a VNet to organize and isolate resources. Security rules are applied per subnet.' },
      { term: 'VNet Peering', definition: 'Connect two VNets so resources communicate privately using Microsoft backbone — no internet traffic.' },
      { term: 'Azure VPN Gateway', definition: 'Sends encrypted traffic between Azure VNet and on-premises network over the public internet (Site-to-Site VPN).' },
      { term: 'Azure ExpressRoute', definition: 'Private, dedicated connection from on-premises to Azure — does not traverse the public internet. Higher reliability and speed.' },
      { term: 'Azure DNS', definition: 'Hosts DNS domains in Azure, providing name resolution using Azure infrastructure.' },
      { term: 'Azure Load Balancer', definition: 'Layer 4 (TCP/UDP) load balancer distributing inbound traffic across backend VMs for high availability.' },
      { term: 'Azure Application Gateway', definition: 'Layer 7 (HTTP/HTTPS) load balancer with Web Application Firewall (WAF), SSL termination, and URL-based routing.' },
      { term: 'Azure CDN', definition: 'Distributes high-bandwidth content globally by caching at edge PoP nodes close to users.' },
      { term: 'Azure DDoS Protection', definition: 'Protects Azure resources from Distributed Denial of Service attacks. Basic (free) and Standard (enhanced) tiers.' },
      { term: 'Network Security Group (NSG)', definition: 'Filter inbound/outbound traffic to Azure resources with allow/deny rules based on IP, port, and protocol.' },
    ],
  },
  {
    icon: <Database className="h-5 w-5" />,
    title: 'Storage & Database Services',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/describe-azure-storage-services/',
    items: [
      { term: 'Azure Blob Storage', definition: 'Object storage for unstructured data: images, videos, logs, backups. Tiers: Hot, Cool, Cold, Archive.' },
      { term: 'Azure Files', definition: 'Fully managed cloud file shares accessible via SMB or NFS protocols — drop-in replacement for on-prem file servers.' },
      { term: 'Azure Queue Storage', definition: 'Message queue for decoupling application components; stores millions of messages.' },
      { term: 'Azure Table Storage', definition: 'NoSQL key-attribute datastore for structured, schemaless data.' },
      { term: 'Azure Disk Storage', definition: 'Block-level storage volumes for Azure VMs, analogous to physical hard drives.' },
      { term: 'Storage Redundancy (LRS)', definition: 'Locally Redundant Storage — 3 copies within a single datacenter. Cheapest option.' },
      { term: 'Storage Redundancy (ZRS)', definition: 'Zone Redundant Storage — 3 copies across Availability Zones in one region.' },
      { term: 'Storage Redundancy (GRS)', definition: 'Geo-Redundant Storage — 6 copies: 3 primary region + 3 in a paired secondary region.' },
      { term: 'Azure SQL Database', definition: 'Fully managed PaaS relational database based on SQL Server. Built-in HA, backups, and scaling.' },
      { term: 'Azure Cosmos DB', definition: 'Globally distributed, multi-model NoSQL database with single-digit ms latency and 99.999% SLA.' },
      { term: 'Azure Database for PostgreSQL/MySQL', definition: 'Managed open-source relational databases with built-in HA and scaling.' },
      { term: 'Azure Cache for Redis', definition: 'In-memory data store based on Redis, used for caching and session management.' },
    ],
  },
  {
    icon: <Shield className="h-5 w-5" />,
    title: 'Identity, Security & Compliance',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/describe-azure-identity-access-security/',
    items: [
      { term: 'Microsoft Entra ID (Azure AD)', definition: 'Microsoft\'s cloud-based identity and access management service. Provides SSO, MFA, and conditional access.' },
      { term: 'Authentication vs Authorization', definition: 'Authentication = verifying who you are. Authorization = determining what you are allowed to do.' },
      { term: 'Multi-Factor Authentication (MFA)', definition: 'Requires two or more factors: something you know (password), have (phone), or are (biometric).' },
      { term: 'Single Sign-On (SSO)', definition: 'Sign in once and access multiple applications without re-entering credentials.' },
      { term: 'Conditional Access', definition: 'Entra ID policy that grants/blocks access based on signals: user location, device compliance, risk level.' },
      { term: 'Role-Based Access Control (RBAC)', definition: 'Grant fine-grained access to Azure resources. Built-in roles: Owner, Contributor, Reader.' },
      { term: 'Zero Trust', definition: 'Security model: verify explicitly, use least privilege access, assume breach. Never trust, always verify.' },
      { term: 'Defense in Depth', definition: 'Layered security approach: physical, identity, perimeter, network, compute, application, data layers.' },
      { term: 'Azure Key Vault', definition: 'Securely store and manage secrets, API keys, passwords, encryption keys, and TLS certificates.' },
      { term: 'Microsoft Defender for Cloud', definition: 'Cloud Security Posture Management (CSPM) + Cloud Workload Protection Platform (CWPP). Provides Secure Score.' },
      { term: 'Microsoft Sentinel', definition: 'Cloud-native SIEM (Security Information & Event Management) and SOAR solution for threat detection and response.' },
      { term: 'Azure Policy', definition: 'Enforce organizational standards and assess compliance at scale — create, assign, and manage policies.' },
      { term: 'Microsoft Purview', definition: 'Unified data governance and compliance solution — data discovery, classification, and compliance management.' },
      { term: 'Service Trust Portal', definition: 'Microsoft portal providing audit reports, compliance guides, and data protection resources.' },
    ],
  },
  {
    icon: <Eye className="h-5 w-5" />,
    title: 'Monitoring & Management',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/describe-monitoring-tools-azure/',
    items: [
      { term: 'Azure Monitor', definition: 'Comprehensive monitoring service collecting metrics and logs from Azure resources, on-prem, and other clouds.' },
      { term: 'Azure Log Analytics', definition: 'Tool within Azure Monitor to write log queries and analyze telemetry data using KQL (Kusto Query Language).' },
      { term: 'Application Insights', definition: 'APM (Application Performance Monitoring) extension of Azure Monitor for live web applications.' },
      { term: 'Azure Alerts', definition: 'Notify or trigger automated actions when monitored metrics cross defined thresholds.' },
      { term: 'Azure Service Health', definition: 'Personalized view of Azure service status, planned maintenance, and health advisories affecting your resources.' },
      { term: 'Azure Advisor', definition: 'Personalized recommendation engine for cost optimization, security, reliability, operational excellence, and performance.' },
      { term: 'Azure Resource Tags', definition: 'Name-value pairs attached to Azure resources for organization, cost tracking, and automation.' },
      { term: 'Azure Locks', definition: 'Prevent accidental deletion or modification of resources. Types: ReadOnly and CanNotDelete.' },
      { term: 'Azure Cloud Shell', definition: 'Browser-based shell (Bash or PowerShell) with Azure CLI and Azure PowerShell pre-installed.' },
    ],
  },
  {
    icon: <DollarSign className="h-5 w-5" />,
    title: 'Cost Management & SLAs',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/describe-cost-management-azure/',
    items: [
      { term: 'Azure Pricing Calculator', definition: 'Estimate the monthly cost of Azure services before deploying. Available at azure.microsoft.com/pricing/calculator.' },
      { term: 'Total Cost of Ownership (TCO) Calculator', definition: 'Compare the cost of on-premises infrastructure vs Azure over a 1–5 year period.' },
      { term: 'Azure Cost Management + Billing', definition: 'Monitor, allocate, and optimize Azure spending with dashboards, budgets, and cost alerts.' },
      { term: 'SLA (Service Level Agreement)', definition: 'Microsoft\'s formal uptime/connectivity commitment for each service (e.g. 99.9%, 99.95%, 99.99%).' },
      { term: 'Composite SLA', definition: 'Combined SLA across multiple services in an architecture — always lower than any individual SLA.' },
      { term: 'Azure Reservations', definition: 'Pre-pay for 1 or 3 years of VM, SQL, Cosmos DB capacity for up to 72% savings vs pay-as-you-go.' },
      { term: 'Azure Hybrid Benefit', definition: 'Use existing on-prem Windows Server or SQL Server licenses with Software Assurance in Azure — up to 40% savings.' },
      { term: 'Spot VMs', definition: 'Use unused Azure capacity at up to 90% discount. Can be evicted with 30-second notice.' },
      { term: 'Dev/Test Pricing', definition: 'Discounted rates for non-production workloads for Visual Studio subscribers.' },
      { term: 'Free Tier', definition: '12 months of select free services, always-free services (e.g. 5 GB Blob), and $200 credit for 30 days for new accounts.' },
    ],
  },
];

// ─── AB-900 ──────────────────────────────────────────────────────────────────

const ab900Meta: ExamMeta = {
  code: 'AB-900',
  title: 'Microsoft Power Platform Fundamentals',
  passingScore: 700,
  questionCount: '40–60',
  duration: '45 minutes',
  learnPath: 'https://learn.microsoft.com/en-us/credentials/certifications/power-platform-fundamentals/',
  domains: [
    { name: 'Describe the business value of Microsoft Power Platform', weight: '25–30%' },
    { name: 'Identify the core components of Microsoft Power Platform', weight: '25–30%' },
    { name: 'Demonstrate the capabilities of Power BI', weight: '10–15%' },
    { name: 'Describe the capabilities of Power Apps', weight: '10–15%' },
    { name: 'Describe the capabilities of Power Automate', weight: '10–15%' },
    { name: 'Describe the capabilities of Microsoft Copilot Studio', weight: '5–10%' },
  ],
};

const ab900Sections: CheatsheetSection[] = [
  {
    icon: <Layers className="h-5 w-5" />,
    title: 'Power Platform Overview',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-power-platform/',
    items: [
      { term: 'Microsoft Power Platform', definition: 'A suite of low-code/no-code tools: Power BI, Power Apps, Power Automate, Microsoft Copilot Studio, and Power Pages.' },
      { term: 'Power BI', definition: 'Business analytics and intelligence tool for connecting to data, creating interactive reports, and sharing insights.' },
      { term: 'Power Apps', definition: 'Low-code platform for building custom business apps — Canvas, Model-Driven, and Portal (Power Pages) apps.' },
      { term: 'Power Automate', definition: 'Workflow automation tool to automate repetitive tasks and business processes across apps and services.' },
      { term: 'Microsoft Copilot Studio', definition: 'No-code chatbot and AI copilot builder (formerly Power Virtual Agents). Deploy bots across channels.' },
      { term: 'Power Pages', definition: 'Low-code platform for building secure, data-driven external-facing websites connected to Dataverse.' },
      { term: 'AI Builder', definition: 'Adds AI/ML capabilities (form processing, object detection, prediction) to apps and flows — no data science required.' },
      { term: 'Connectors', definition: 'API wrappers that connect Power Platform to 900+ services. Standard connectors (M365, SharePoint) and Premium connectors (Dataverse, SQL, SAP).' },
      { term: 'Microsoft Dataverse', definition: 'The underlying cloud data platform for Power Platform — provides secure, scalable data storage with a standardized schema.' },
      { term: 'Power Platform Admin Center', definition: 'Central portal for managing environments, DLP policies, capacity, licensing, and governance.' },
    ],
  },
  {
    icon: <Database className="h-5 w-5" />,
    title: 'Microsoft Dataverse',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-common-data-service/',
    items: [
      { term: 'Dataverse', definition: 'Scalable, cloud-based data service used to store and manage data for business applications. Based on Microsoft SQL.' },
      { term: 'Tables (formerly Entities)', definition: 'Structured containers for storing records — similar to database tables. Can be Standard, Activity, or Virtual.' },
      { term: 'Standard Tables', definition: 'Pre-built tables provided by Microsoft (e.g. Account, Contact, Lead, Case, Opportunity).' },
      { term: 'Custom Tables', definition: 'Tables created by makers to store organization-specific data that doesn\'t fit standard tables.' },
      { term: 'Columns (formerly Fields)', definition: 'Data attributes within a table. Types include Text, Number, Date, Lookup, Choice, Image, File, etc.' },
      { term: 'Relationships', definition: 'Define how tables relate: One-to-Many (1:N), Many-to-Many (N:N), or Lookup column.' },
      { term: 'Views', definition: 'Saved queries that define which records and columns are displayed in a list — used in Model-Driven Apps.' },
      { term: 'Forms', definition: 'Define the layout for creating or editing a single record in a Model-Driven App.' },
      { term: 'Business Rules', definition: 'No-code logic applied at the table/form layer to enforce validation, set fields, or show/hide columns.' },
      { term: 'Dataverse for Teams', definition: 'A simplified version of Dataverse embedded in Microsoft Teams — for lightweight apps without a full Dataverse license.' },
      { term: 'Calculated & Rollup Columns', definition: 'Calculated = formula-based field. Rollup = aggregates data from related records (e.g. sum of invoices).' },
      { term: 'Auditing', definition: 'Built-in feature to track who created, modified, or deleted records and when.' },
    ],
  },
  {
    icon: <BarChart3 className="h-5 w-5" />,
    title: 'Power BI',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-power-bi/',
    items: [
      { term: 'Power BI Desktop', definition: 'Free Windows application for connecting to data, transforming it, and creating reports and visuals.' },
      { term: 'Power BI Service', definition: 'Cloud-based SaaS platform (app.powerbi.com) for publishing, sharing, and collaborating on reports and dashboards.' },
      { term: 'Power BI Mobile', definition: 'iOS and Android apps for viewing and interacting with Power BI dashboards and reports on the go.' },
      { term: 'Dataset (Semantic Model)', definition: 'A collection of data imported or connected to Power BI. Foundation for reports.' },
      { term: 'Report', definition: 'One or more pages of visualizations built from a dataset. Can have slicers, filters, and drill-throughs.' },
      { term: 'Dashboard', definition: 'A single canvas of pinned tiles from reports/datasets for at-a-glance KPI monitoring. Can\'t be filtered like a report.' },
      { term: 'Workspace', definition: 'Collaborative space in Power BI Service to store, manage, and share dashboards, reports, and datasets.' },
      { term: 'App (Power BI App)', definition: 'A packaged collection of dashboards and reports published from a workspace for broad distribution.' },
      { term: 'Power Query (M Language)', definition: 'Data transformation and cleansing tool in Power BI Desktop used before loading data into the model.' },
      { term: 'DAX (Data Analysis Expressions)', definition: 'Formula language for creating calculated columns, measures, and tables in the data model.' },
      { term: 'Measure', definition: 'A DAX calculation evaluated dynamically based on the current filter context (e.g. Total Sales, YoY Growth).' },
      { term: 'Import vs DirectQuery vs Live Connection', definition: 'Import = copy data into model. DirectQuery = query source live. Live Connection = connect to existing Power BI / SSAS model.' },
      { term: 'Row-Level Security (RLS)', definition: 'Restricts data visible to specific users within a report based on defined DAX filter rules.' },
      { term: 'Data Gateway', definition: 'Bridge between on-premises data sources and Power BI Service for scheduled refresh or DirectQuery.' },
    ],
  },
  {
    icon: <Zap className="h-5 w-5" />,
    title: 'Power Automate',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-power-automate/',
    items: [
      { term: 'Cloud Flow', definition: 'Automated workflow running in the cloud. Subtypes: Automated (event-triggered), Scheduled, and Instant (manual).' },
      { term: 'Desktop Flow', definition: 'Robotic Process Automation (RPA) flow that automates UI-based tasks on the desktop or in legacy apps.' },
      { term: 'Business Process Flow', definition: 'A guided, stage-based process to standardize how users work through Dataverse records.' },
      { term: 'Trigger', definition: 'The event that starts a flow. Examples: new email, record created in Dataverse, manual button, scheduled time.' },
      { term: 'Action', definition: 'A step within the flow performing an operation (send email, create record, post Teams message, call HTTP).' },
      { term: 'Condition', definition: 'Branching logic (if/else) that executes different actions based on data values.' },
      { term: 'Loop (Apply to Each)', definition: 'Iterate over a collection of items and perform actions for each item.' },
      { term: 'Approval Flow', definition: 'Built-in pattern that sends approval requests to users via email or Teams and waits for their response.' },
      { term: 'Environment Variables', definition: 'Store configuration values (URLs, credentials) that can be referenced across multiple flows within a solution.' },
      { term: 'Standard Connector', definition: 'Free connectors available with any Microsoft 365 or Power Platform license (e.g. SharePoint, Outlook, Teams).' },
      { term: 'Premium Connector', definition: 'Connectors requiring a premium Power Automate license (e.g. Dataverse, SQL Server, HTTP, Salesforce, SAP).' },
      { term: 'Custom Connector', definition: 'Connector built by makers to wrap any REST API not already available in the connector library.' },
      { term: 'Flow Checker', definition: 'Built-in validation tool that identifies errors and warnings in a flow before saving.' },
    ],
  },
  {
    icon: <Bot className="h-5 w-5" />,
    title: 'Power Apps',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-power-apps/',
    items: [
      { term: 'Canvas App', definition: 'App built from a blank canvas — maker controls layout by dragging controls, connects to any data source. Excel-like Power Fx formulas.' },
      { term: 'Model-Driven App', definition: 'App generated from the Dataverse data model. Consistent, responsive UI auto-generated; best for complex data-centric scenarios.' },
      { term: 'Power Fx', definition: 'The open-source, low-code formula language used in Power Apps — based on Excel formula syntax.' },
      { term: 'Gallery Control', definition: 'Displays a scrollable list of records from a data source. Each item can show multiple columns.' },
      { term: 'Form Control', definition: 'Display or edit a single record from a data source with labeled fields.' },
      { term: 'Screen Navigation', definition: 'Use Navigate() or Back() Power Fx functions to move between screens in a Canvas App.' },
      { term: 'Data Source', definition: 'Any connection that provides data to an app: SharePoint, Dataverse, SQL, Excel, REST APIs, etc.' },
      { term: 'Collections', definition: 'In-memory tables within a Canvas App used to store and manipulate data locally (ClearCollect, Collect, Remove).' },
      { term: 'Variables (Context & Global)', definition: 'Context variables (UpdateContext) are screen-scoped; Global variables (Set) are accessible across all screens.' },
      { term: 'Component', definition: 'Reusable UI element in Canvas Apps shared across screens or apps — similar to a custom control.' },
      { term: 'Solution', definition: 'Container for packaging Power Platform components (apps, flows, tables, connectors) for transport between environments.' },
      { term: 'App Checker', definition: 'Built-in tool that validates Canvas Apps for errors, accessibility issues, and formula problems.' },
      { term: 'Delegation', definition: 'When a data query is processed by the data source (server-side) rather than locally — required for large datasets.' },
    ],
  },
  {
    icon: <Cpu className="h-5 w-5" />,
    title: 'Microsoft Copilot Studio & AI Builder',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-power-virtual-agents/',
    items: [
      { term: 'Microsoft Copilot Studio', definition: 'Low-code platform for building and deploying intelligent chatbots and AI copilots (formerly Power Virtual Agents).' },
      { term: 'Topic', definition: 'A building block of a bot — defines how the bot responds to a specific user intent using a trigger phrase and conversation path.' },
      { term: 'Trigger Phrases', definition: 'Keywords or phrases that activate a specific topic when detected in a user message.' },
      { term: 'Entities', definition: 'Pre-built or custom information extractors that identify key data in user messages (e.g. date, number, city).' },
      { term: 'System Topics', definition: 'Pre-built topics handling fallback, escalation, end of conversation, and other system events.' },
      { term: 'Actions (Calling Flows)', definition: 'Invoke Power Automate flows from within a bot topic to perform backend operations.' },
      { term: 'Channels', definition: 'Platforms where bots are published: Teams, websites, Facebook Messenger, Slack, Cortana, and more.' },
      { term: 'Generative AI (Copilot)', definition: 'Copilot Studio can use Azure OpenAI and Bing grounding to give bots generative AI answers from knowledge sources.' },
      { term: 'AI Builder', definition: 'Pre-built and custom AI model library for Power Platform — no data science required.' },
      { term: 'Document Processing (Form Recognizer)', definition: 'AI Builder model that extracts key-value pairs and table data from documents and forms.' },
      { term: 'Object Detection', definition: 'AI Builder model that identifies objects in images for inventory, safety, and quality control scenarios.' },
      { term: 'Prediction Model', definition: 'AI Builder supervised ML model that predicts a Yes/No outcome from Dataverse data (e.g. will a lead convert?).' },
      { term: 'Sentiment Analysis', definition: 'AI Builder capability to determine positive/negative/neutral sentiment from text input.' },
    ],
  },
  {
    icon: <Settings className="h-5 w-5" />,
    title: 'Administration, Security & Licensing',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-common-data-service/',
    items: [
      { term: 'Environment', definition: 'Container for Power Platform resources (apps, flows, data). Separate environments for dev, test, and production.' },
      { term: 'Default Environment', definition: 'Automatically created per tenant; accessible to all users. Should not be used for production apps.' },
      { term: 'Sandbox Environment', definition: 'Non-production environment that can be reset and copied from production for testing.' },
      { term: 'DLP (Data Loss Prevention) Policy', definition: 'Admin-defined policy that classifies connectors into Business, Non-Business, or Blocked groups to prevent data leakage.' },
      { term: 'Security Role', definition: 'Controls what a user can do with records in Dataverse: Create, Read, Write, Delete, Append, Append To, Assign, Share.' },
      { term: 'Business Unit', definition: 'Hierarchical security boundary in Dataverse — restricts record visibility and operations.' },
      { term: 'Teams (Dataverse Teams)', definition: 'Group of users in Dataverse that can own records and be assigned security roles.' },
      { term: 'Power Platform Admin Center', definition: 'Central admin portal to manage environments, capacity, DLP policies, user licenses, and tenant settings.' },
      { term: 'CoE Starter Kit', definition: 'Free Microsoft toolkit of apps, flows, and dashboards to govern and manage Power Platform adoption.' },
      { term: 'Managed Environments', definition: 'Premium admin feature with enhanced governance: usage insights, sharing limits, solution checker enforcement, pipelines.' },
      { term: 'Microsoft 365 License (Seeded)', definition: 'Provides limited Power Apps/Automate access — standard connectors only, no Dataverse.' },
      { term: 'Power Apps Per User Plan', definition: 'Unlimited apps for one user with Dataverse storage and premium connectors. ~$20/user/month.' },
      { term: 'Power Apps Per App Plan', definition: 'One app or portal for one user with Dataverse access. Lower cost for targeted deployments. ~$5/user/app/month.' },
      { term: 'Power Automate Premium Plan', definition: 'Cloud flows with premium connectors and Dataverse. Required for desktop/RPA flows.' },
    ],
  },
];

// ─── Color Map ─────────────────────────────────────────────────────────────────

const colorMap: Record<string, Record<string, string>> = {
  blue: {
    badge: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400',
    icon: 'text-blue-600 dark:text-blue-400',
    iconBg: 'bg-blue-50 dark:bg-blue-900/20',
    border: 'border-blue-200 dark:border-blue-800',
    termText: 'text-blue-700 dark:text-blue-300',
    learnLink: 'text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200',
    tabActive: 'bg-white dark:bg-gray-700 text-blue-700 dark:text-blue-300 shadow-sm',
    quizBtn: 'bg-blue-600 hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-600',
  },
  purple: {
    badge: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400',
    icon: 'text-purple-600 dark:text-purple-400',
    iconBg: 'bg-purple-50 dark:bg-purple-900/20',
    border: 'border-purple-200 dark:border-purple-800',
    termText: 'text-purple-700 dark:text-purple-300',
    learnLink: 'text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200',
    tabActive: 'bg-white dark:bg-gray-700 text-purple-700 dark:text-purple-300 shadow-sm',
    quizBtn: 'bg-purple-600 hover:bg-purple-700 dark:bg-purple-700 dark:hover:bg-purple-600',
  },
  teal: {
    badge: 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-400',
    icon: 'text-teal-600 dark:text-teal-400',
    iconBg: 'bg-teal-50 dark:bg-teal-900/20',
    border: 'border-teal-200 dark:border-teal-800',
    termText: 'text-teal-700 dark:text-teal-300',
    learnLink: 'text-teal-600 dark:text-teal-400 hover:text-teal-800 dark:hover:text-teal-200',
    tabActive: 'bg-white dark:bg-gray-700 text-teal-700 dark:text-teal-300 shadow-sm',
    quizBtn: 'bg-teal-600 hover:bg-teal-700 dark:bg-teal-700 dark:hover:bg-teal-600',
  },
  orange: {
    badge: 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400',
    icon: 'text-orange-500 dark:text-orange-400',
    iconBg: 'bg-orange-50 dark:bg-orange-900/20',
    border: 'border-orange-200 dark:border-orange-800',
    termText: 'text-orange-700 dark:text-orange-300',
    learnLink: 'text-orange-500 dark:text-orange-400 hover:text-orange-700 dark:hover:text-orange-200',
    tabActive: 'bg-white dark:bg-gray-700 text-orange-700 dark:text-orange-300 shadow-sm',
    quizBtn: 'bg-orange-500 hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-500',
  },
};

// ─── AZ-102 ──────────────────────────────────────────────────────────────────

const az102Meta: ExamMeta = {
  code: 'AZ-102',
  title: 'Microsoft Azure Administrator',
  passingScore: 700,
  questionCount: '40–60',
  duration: '120 minutes',
  learnPath: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-administrator/',
  domains: [
    { name: 'Manage Azure identities and governance', weight: '20–25%' },
    { name: 'Implement and manage storage', weight: '15–20%' },
    { name: 'Deploy and manage Azure compute resources', weight: '20–25%' },
    { name: 'Implement and manage virtual networking', weight: '15–20%' },
    { name: 'Monitor and maintain Azure resources', weight: '10–15%' },
  ],
};

const az102Sections: CheatsheetSection[] = [
  {
    icon: <Shield className="h-5 w-5" />,
    title: 'Identity & Access Management',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/manage-users-and-groups-in-aad/',
    items: [
      { term: 'Microsoft Entra ID (Azure AD)', definition: 'Cloud-based identity service for managing users, groups, and application access in Azure and Microsoft 365.' },
      { term: 'Azure AD Connect', definition: 'On-premises agent that syncs on-prem AD users, groups, and password hashes to Azure AD (hybrid identity).' },
      { term: 'Password Hash Sync (PHS)', definition: 'Syncs a hash of on-prem user passwords to Azure AD — simplest hybrid auth method.' },
      { term: 'Pass-Through Authentication (PTA)', definition: 'Validates passwords against on-prem AD in real-time without syncing password hashes.' },
      { term: 'Federation (AD FS)', definition: 'Delegates authentication to on-prem AD FS; required for smart card or custom MFA scenarios.' },
      { term: 'RBAC Roles', definition: 'Azure resource roles: Owner (full access + delegation), Contributor (full access, no delegation), Reader (read only).' },
      { term: 'Custom RBAC Role', definition: 'Define granular permissions not covered by built-in roles using JSON action/notAction/dataAction definitions.' },
      { term: 'Privileged Identity Management (PIM)', definition: 'Just-in-time, time-limited, approval-gated elevation to privileged roles with full audit logging.' },
      { term: 'Conditional Access', definition: 'Entra ID policy engine granting/blocking access based on user, device, location, and risk signals.' },
      { term: 'Managed Identity', definition: 'Azure-managed service principal for Azure resources — eliminates credential management in code.' },
    ],
  },
  {
    icon: <Database className="h-5 w-5" />,
    title: 'Storage',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/create-azure-storage-account/',
    items: [
      { term: 'Storage Account Types', definition: 'Standard (HDD-backed) and Premium (SSD-backed). Premium supports Blob, File Shares, or Block Blobs depending on account kind.' },
      { term: 'Access Tiers', definition: 'Hot (frequent access), Cool (infrequent ≥30 days), Cold (≥90 days), Archive (≥180 days, offline). Cool/Cold/Archive have retrieval costs.' },
      { term: 'Lifecycle Management', definition: 'Policy-based rules to automatically move blobs between tiers or delete them based on age or last-access time.' },
      { term: 'Shared Access Signature (SAS)', definition: 'Delegated URI granting time-limited, permission-scoped access to storage resources without sharing account keys.' },
      { term: 'Storage Firewall & VNet Rules', definition: 'Restrict storage account access to specific VNets, subnets, or IP ranges via service endpoints or private endpoints.' },
      { term: 'Azure Files', definition: 'Fully managed SMB/NFS file shares mountable on Windows, Linux, or macOS — ideal for lifting on-prem file servers.' },
      { term: 'Azure File Sync', definition: 'Extends on-prem Windows file servers to Azure with cloud tiering (infrequently used files stored in Azure only).' },
      { term: 'Storage Replication', definition: 'LRS (local), ZRS (zone), GRS (geo), GZRS (geo-zone). RA-GRS/RA-GZRS add read access to the secondary region.' },
      { term: 'Immutable Blob Storage', definition: 'WORM (Write Once, Read Many) policies — time-based or legal hold — prevent deletion or modification of blobs.' },
    ],
  },
  {
    icon: <Cpu className="h-5 w-5" />,
    title: 'Compute',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/configure-virtual-machines/',
    items: [
      { term: 'VM Sizes', definition: 'Grouped by family: General Purpose (B, D), Compute Optimized (F), Memory Optimized (E, M), Storage Optimized (L), GPU (N), HPC (H).' },
      { term: 'Availability Set', definition: 'Groups VMs across fault domains (separate rack/power) and update domains (rolled maintenance). 99.95% SLA.' },
      { term: 'Availability Zone', definition: 'Places VMs across physically separate datacenters in a region. 99.99% SLA for 2+ VMs in different zones.' },
      { term: 'VM Scale Sets (VMSS)', definition: 'Auto-scale identical VMs based on CPU, memory, custom metrics, or schedule. Supports rolling upgrades.' },
      { term: 'Azure Dedicated Host', definition: 'Physical server dedicated to your organization — provides hardware isolation and control over maintenance windows.' },
      { term: 'Spot VMs', definition: 'Use spare Azure capacity at up to 90% discount. Can be evicted on 30-second notice when Azure needs the capacity back.' },
      { term: 'Azure Disk Types', definition: 'Ultra (highest IOPS), Premium SSD v2, Premium SSD, Standard SSD, Standard HDD. Select based on IOPS and throughput requirements.' },
      { term: 'Disk Snapshots', definition: 'Point-in-time read-only copy of a managed disk. Used for backup or creating new disks.' },
      { term: 'Azure Backup for VMs', definition: 'Application-consistent VM backup to Recovery Services Vault with configurable retention and instant restore.' },
      { term: 'Azure Site Recovery (ASR)', definition: 'Continuous replication of VMs for disaster recovery. Supports Azure-to-Azure, on-prem-to-Azure failover.' },
    ],
  },
  {
    icon: <Network className="h-5 w-5" />,
    title: 'Virtual Networking',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/configure-virtual-networks/',
    items: [
      { term: 'VNet Address Space', definition: 'CIDR range assigned to a VNet (e.g. 10.0.0.0/16). Cannot overlap with peered VNets.' },
      { term: 'Subnet', definition: 'Subdivision of a VNet address space. Azure reserves 5 IPs per subnet (first 4 + last 1).' },
      { term: 'Network Security Group (NSG)', definition: 'Stateful L4 firewall. Rules have priority (100–4096; lower = higher priority), source/dest, port, and allow/deny action.' },
      { term: 'Application Security Group (ASG)', definition: 'Tag VMs logically (e.g. "WebServers") and reference them in NSG rules instead of individual IPs.' },
      { term: 'User Defined Route (UDR)', definition: 'Override Azure default routes to force traffic through an NVA, Azure Firewall, or VPN gateway.' },
      { term: 'VNet Peering', definition: 'Private connectivity between two VNets over Microsoft backbone. Non-overlapping address spaces required. Can span regions (Global Peering).' },
      { term: 'Azure Bastion', definition: 'PaaS service providing secure, browser-based RDP/SSH to VMs without public IPs or exposing port 3389/22.' },
      { term: 'Azure VPN Gateway', definition: 'IPsec/IKE VPN tunnels for Site-to-Site (on-prem), Point-to-Site (client), or VNet-to-VNet connections.' },
      { term: 'ExpressRoute', definition: 'Private, dedicated connection to Azure (via partner) with up to 100 Gbps, no public internet, and higher SLAs.' },
      { term: 'Azure Firewall', definition: 'Managed, stateful L4–L7 network firewall with built-in HA, auto-scaling, threat intelligence, and IDPS (Premium).' },
      { term: 'Private Endpoint', definition: 'Assigns a private IP to an Azure PaaS service (e.g. Storage, SQL) in your VNet — all traffic stays on Microsoft backbone.' },
      { term: 'Service Endpoint', definition: 'Extends VNet identity to Azure services via optimal routing. Less isolation than Private Endpoint.' },
    ],
  },
  {
    icon: <Eye className="h-5 w-5" />,
    title: 'Monitoring & Governance',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/configure-azure-monitor/',
    items: [
      { term: 'Azure Monitor', definition: 'Collects metrics and logs from all Azure resources. Foundation for alerting, dashboards, and autoscale.' },
      { term: 'Log Analytics Workspace', definition: 'Centralized store for log data from resources, VMs (via agent), and services. Query with KQL.' },
      { term: 'Diagnostic Settings', definition: 'Route resource-level logs and metrics to Log Analytics, Event Hubs, or Storage for analysis and archiving.' },
      { term: 'Azure Alerts', definition: 'Trigger actions (email, webhook, Logic App, Azure Function) when metrics or log query results cross thresholds.' },
      { term: 'Azure Advisor', definition: 'Recommendations across Cost, Security, Reliability, Operational Excellence, and Performance.' },
      { term: 'Azure Policy', definition: 'Enforce rules on resources at scale. Effects: Audit, Deny, Append, Modify, DeployIfNotExists.' },
      { term: 'Management Groups', definition: 'Hierarchy above subscriptions. Apply policies and RBAC at a group level to cascade to all children.' },
      { term: 'Resource Locks', definition: 'CanNotDelete: prevent deletion. ReadOnly: prevent any modification. Inherited by child resources.' },
      { term: 'Azure Cost Management', definition: 'View, analyze, and forecast spending. Set budgets and alerts. Allocate costs via tags.' },
      { term: 'Tags', definition: 'Key-value metadata on resources for cost allocation, automation, and governance. Max 50 tags per resource.' },
    ],
  },
];

// ─── AZ-204 ──────────────────────────────────────────────────────────────────

const az204Meta: ExamMeta = {
  code: 'AZ-204',
  title: 'Developing Solutions for Microsoft Azure',
  passingScore: 700,
  questionCount: '40–60',
  duration: '120 minutes',
  learnPath: 'https://learn.microsoft.com/en-us/credentials/certifications/azure-developer/',
  domains: [
    { name: 'Develop Azure compute solutions', weight: '25–30%' },
    { name: 'Develop for Azure storage', weight: '15–20%' },
    { name: 'Implement Azure security', weight: '20–25%' },
    { name: 'Monitor, troubleshoot, and optimize Azure solutions', weight: '15–20%' },
    { name: 'Connect to and consume Azure services and third-party services', weight: '15–20%' },
  ],
};

const az204Sections: CheatsheetSection[] = [
  {
    icon: <Zap className="h-5 w-5" />,
    title: 'Azure Functions & Compute',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/explore-azure-functions/',
    items: [
      { term: 'Azure Functions', definition: 'Serverless, event-driven compute. Supported languages: C#, JavaScript, Python, Java, PowerShell, TypeScript.' },
      { term: 'Consumption Plan', definition: 'Auto-scale, pay-per-execution. Cold start possible. 1.5 GB memory limit, 10 min max execution time.' },
      { term: 'Premium Plan', definition: 'Pre-warmed workers (no cold start), VNet integration, longer execution time. Billed per vCPU/memory seconds.' },
      { term: 'Dedicated (App Service) Plan', definition: 'Run on existing App Service plan VMs. Best for predictable workloads with always-on requirement.' },
      { term: 'Triggers', definition: 'HTTP, Timer, Blob Storage, Queue Storage, Service Bus, Event Hub, Event Grid, Cosmos DB change feed, and more.' },
      { term: 'Bindings', definition: 'Declarative input/output connections to services (e.g. read from Blob, write to Table) without boilerplate code.' },
      { term: 'Durable Functions', definition: 'Stateful orchestrations on top of Azure Functions. Patterns: Function Chaining, Fan-out/Fan-in, Async HTTP API, Monitor, Saga.' },
      { term: 'Azure App Service', definition: 'PaaS for web apps, APIs, and mobile backends. Supports auto-scaling, deployment slots, VNet integration, and custom domains.' },
      { term: 'Deployment Slots', definition: 'Staging environments within App Service. Swap slots for zero-downtime deployments with instant rollback capability.' },
      { term: 'App Service Environment (ASE)', definition: 'Fully isolated, dedicated App Service deployment in your VNet — for highest scale and strict isolation requirements.' },
    ],
  },
  {
    icon: <Database className="h-5 w-5" />,
    title: 'Storage & Cosmos DB',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/explore-azure-blob-storage/',
    items: [
      { term: 'Blob Storage Tiers', definition: 'Hot (frequent access, highest storage cost), Cool (≥30 days), Cold (≥90 days), Archive (≥180 days, hours to rehydrate).' },
      { term: 'Blob Lifecycle Management', definition: 'JSON/YAML policies automatically tier or delete blobs based on age or last-modified/last-access time.' },
      { term: 'Blob Versioning & Soft Delete', definition: 'Versioning keeps previous blob states; Soft Delete retains deleted blobs for a configurable retention period.' },
      { term: 'Cosmos DB APIs', definition: 'NoSQL (Core), MongoDB, Cassandra, Gremlin (graph), Table, PostgreSQL. Choose based on existing SDK/workload.' },
      { term: 'Request Units (RU/s)', definition: 'Cosmos DB currency for throughput. 1 RU = read of 1 KB item. Write costs ~5x, complex queries cost more.' },
      { term: 'Partition Key', definition: 'Determines data distribution across physical partitions. Choose high-cardinality keys to avoid hot partitions.' },
      { term: 'Consistency Levels', definition: 'Strong → Bounded Staleness → Session → Consistent Prefix → Eventual. Stronger = higher latency, lower availability.' },
      { term: 'Change Feed', definition: 'Ordered stream of all inserts and updates in a Cosmos container — used to trigger Azure Functions or materialize views.' },
      { term: 'Azure SQL Serverless', definition: 'Auto-scales compute 0.5–40 vCores, auto-pauses on inactivity. Billed per second — ideal for intermittent workloads.' },
      { term: 'Azure Cache for Redis', definition: 'In-memory cache using Redis data structures: Strings, Hashes, Lists, Sets, Sorted Sets, Streams.' },
    ],
  },
  {
    icon: <Shield className="h-5 w-5" />,
    title: 'Security & Identity',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/implement-authentication-by-using-microsoft-authentication-library/',
    items: [
      { term: 'Microsoft Identity Platform', definition: 'Azure AD v2.0 endpoint for OAuth 2.0 and OIDC authentication. Supports work accounts, personal MSA, and social identities.' },
      { term: 'OAuth 2.0 Flows', definition: 'Auth Code (web apps), Auth Code + PKCE (SPAs/mobile), Client Credentials (daemons), Device Code (CLIs), On-Behalf-Of (APIs calling APIs).' },
      { term: 'MSAL (Microsoft Authentication Library)', definition: 'Microsoft SDK for acquiring tokens from Azure AD. Available for .NET, JavaScript, Python, Java, iOS, Android.' },
      { term: 'Managed Identity', definition: 'System-assigned (tied to resource lifecycle) or User-assigned (shared across resources). No credentials to manage.' },
      { term: 'Azure Key Vault', definition: 'Securely store Secrets, Keys (RSA/EC for encryption/signing), and Certificates. Access via RBAC or access policies.' },
      { term: 'Key Vault References (App Service)', definition: 'App Setting value as @Microsoft.KeyVault(SecretUri=...) — App Service auto-fetches the secret at runtime.' },
      { term: 'Shared Access Signature (SAS)', definition: 'Delegate access to Storage with custom permissions, expiry, and IP restrictions. Types: Account, Service, User Delegation.' },
      { term: 'App Registration', definition: 'Registers an app with Azure AD — creates a client ID and optionally a client secret or certificate for authentication.' },
      { term: 'Microsoft Graph', definition: 'Unified REST API for accessing Microsoft 365, Azure AD, and other Microsoft cloud data. Endpoint: graph.microsoft.com.' },
    ],
  },
  {
    icon: <Layers className="h-5 w-5" />,
    title: 'Messaging & Event-Driven',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/discover-azure-message-queue/',
    items: [
      { term: 'Azure Storage Queue', definition: 'Simple, low-cost queue. Messages up to 64 KB, retention up to 7 days. HTTP accessible. No ordering guarantee.' },
      { term: 'Azure Service Bus Queue', definition: 'Enterprise queue. Messages up to 256 KB (1 MB Premium). FIFO, duplicate detection, dead-letter queue, sessions.' },
      { term: 'Service Bus Topics/Subscriptions', definition: 'Publish-subscribe fan-out. One message published to a topic is independently received by each subscription.' },
      { term: 'Azure Event Grid', definition: 'Push-based event routing service. Near-real-time delivery. Retries with backoff. Dead-lettering to Blob Storage.' },
      { term: 'Azure Event Hub', definition: 'High-throughput event streaming (millions/sec). Partitioned consumer model. Retention up to 90 days. Kafka-compatible.' },
      { term: 'Consumer Group (Event Hub)', definition: 'Independent reader view of an Event Hub stream — allows multiple apps to process the same stream at their own pace.' },
      { term: 'Azure API Management (APIM)', definition: 'Gateway for publishing, securing, and monitoring APIs. Features: policies, developer portal, versioning, subscriptions.' },
      { term: 'APIM Policies', definition: 'XML pipeline of inbound/outbound/backend/on-error statements. Common: rate-limit, validate-jwt, cache-lookup, set-header, rewrite-uri.' },
    ],
  },
  {
    icon: <Eye className="h-5 w-5" />,
    title: 'Monitoring & Optimization',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/monitor-app-performance/',
    items: [
      { term: 'Application Insights', definition: 'APM for web apps. Tracks requests, dependencies, exceptions, page views, user flows. Supports distributed tracing.' },
      { term: 'Instrumentation Key / Connection String', definition: 'Credential used to configure an SDK or agent to send telemetry to a specific Application Insights resource.' },
      { term: 'Custom Events & Metrics', definition: 'Use TrackEvent(), TrackMetric(), TrackException() via the App Insights SDK to emit application-specific telemetry.' },
      { term: 'Live Metrics', definition: 'Real-time dashboard showing requests, failures, exceptions, server CPU/memory — < 1 second latency.' },
      { term: 'Availability Tests', definition: 'Scheduled synthetic HTTP requests from Azure PoPs to test endpoint availability and response time globally.' },
      { term: 'Smart Detection', definition: 'Automatic anomaly detection in Application Insights — alerts on sudden spikes in failure rates or response times.' },
      { term: 'Azure Content Delivery Network (CDN)', definition: 'Cache static content at 130+ PoPs globally. Reduce origin load and latency for end users.' },
      { term: 'Azure Cache for Redis — Patterns', definition: 'Cache-Aside (lazy load), Write-Through, Session Store, Message Queue. Use TTL to prevent stale data.' },
    ],
  },
  {
    icon: <Globe className="h-5 w-5" />,
    title: 'App Service & Containers',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-to-azure-app-service/',
    items: [
      { term: 'App Service Plan', definition: 'Defines region, VM size, OS, and number of instances. Multiple apps can share one plan.' },
      { term: 'App Settings & Connection Strings', definition: 'Environment variables injected at runtime. Override values per deployment slot without changing code.' },
      { term: 'WebJobs', definition: 'Background tasks (scripts/executables) running in the context of an App Service app. Triggered or continuous.' },
      { term: 'Azure Container Instances (ACI)', definition: 'Run containers on-demand without managing VMs. Billed per second. Ideal for batch jobs and dev/test.' },
      { term: 'Azure Container Registry (ACR)', definition: 'Private OCI-compliant registry for Docker images and Helm charts. Geo-replication available on Premium tier.' },
      { term: 'Azure Kubernetes Service (AKS)', definition: 'Managed Kubernetes cluster. Azure manages control plane; you manage worker nodes (or use virtual nodes for serverless).' },
      { term: 'Container Apps', definition: 'Serverless containers powered by Kubernetes and KEDA. No K8s expertise needed. Built-in autoscaling and Dapr support.' },
      { term: 'Health Checks (App Service)', definition: 'App Service pings a specified path; unhealthy instances are removed from load balancer rotation and replaced.' },
    ],
  },
];

// ─── GH-300 ───────────────────────────────────────────────────────────────────

const gh300Meta: ExamMeta = {
  code: 'GH-300',
  title: 'GitHub Copilot Fundamentals',
  passingScore: 700,
  questionCount: '40–60',
  duration: '90 minutes',
  learnPath: 'https://learn.microsoft.com/en-us/training/paths/copilot/',
  domains: [
    { name: 'Describe GitHub Copilot features and use cases', weight: '20–25%' },
    { name: 'Plan and manage GitHub Copilot for organisations', weight: '20–25%' },
    { name: 'Use GitHub Copilot with IDEs', weight: '25–30%' },
    { name: 'Prompt engineering and context', weight: '15–20%' },
    { name: 'Responsible AI, privacy, and limitations', weight: '10–15%' },
  ],
};

const gh300Sections: CheatsheetSection[] = [
  {
    icon: <GitBranch className="h-5 w-5" />,
    title: 'Core Features & IDE Integration',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-to-github-copilot/',
    items: [
      { term: 'Inline Suggestions (ghost text)', definition: 'Copilot displays greyed-out completions at the cursor. Press Tab to accept, Esc to dismiss, Alt+] / Alt+[ to cycle through suggestions.' },
      { term: 'Copilot Completions Panel', definition: 'Alt+Enter (Option+Enter on Mac) opens a panel with up to 10 alternative suggestions for the current cursor position.' },
      { term: 'Copilot Chat', definition: 'Conversational AI panel inside the IDE for explanations, refactors, test generation, and multi-turn coding discussions.' },
      { term: 'Slash Commands', definition: '/explain — explain code; /fix — suggest a fix; /test — generate unit tests; /doc — generate documentation; /new — scaffold a project.' },
      { term: 'Copilot CLI (gh copilot)', definition: '`gh copilot suggest` for command suggestions; `gh copilot explain` for explanations. Requires the GitHub CLI (`gh`).' },
      { term: 'Supported IDEs', definition: 'VS Code, Visual Studio, JetBrains IDEs (IntelliJ, PyCharm, WebStorm, etc.), Vim/Neovim, Azure Data Studio, and GitHub.com.' },
      { term: 'Copilot for Pull Requests', definition: 'Auto-generates PR descriptions and review summaries. Available on GitHub.com with Copilot Enterprise.' },
    ],
  },
  {
    icon: <Code2 className="h-5 w-5" />,
    title: 'Prompt Engineering',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-prompt-engineering-with-github-copilot/',
    items: [
      { term: 'Context window', definition: 'Copilot reads the current file, open editor tabs, comments, and cursor position as context. More relevant context → better suggestions.' },
      { term: 'Zero-shot prompting', definition: 'Describing the task in a comment with no examples. Works for simple, well-known patterns.' },
      { term: 'Few-shot prompting', definition: 'Providing one or more input/output examples inside a comment gives Copilot a concrete pattern to follow for more accurate completions.' },
      { term: 'Comment-driven prompts', definition: 'Writing a detailed comment before a function (describing inputs, outputs, edge cases, and constraints) is the most effective prompt pattern in editors.' },
      { term: 'Specificity', definition: 'Precise, specific prompts (naming types, constraints, and libraries) outperform vague, open-ended descriptions every time.' },
      { term: 'Iterative refinement', definition: 'If the first suggestion is wrong, add more context, rephrase the comment, or use Copilot Chat for a back-and-forth correction.' },
    ],
  },
  {
    icon: <Shield className="h-5 w-5" />,
    title: 'Plans, Licensing & Responsible AI',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/responsible-ai-with-github-copilot/',
    items: [
      { term: 'Copilot Individual', definition: 'Personal subscription ($10/month or $100/year). Free for verified students and popular OSS maintainers. Code may be used for model improvement (opt-out available).' },
      { term: 'Copilot Business', definition: '$19/user/month. Code is never retained for training. Org-level policy management, duplication detection, and audit logs.' },
      { term: 'Copilot Enterprise', definition: '$39/user/month. All Business features plus Copilot knowledge bases, Copilot Chat on GitHub.com, PR summaries, and custom fine-tuning.' },
      { term: 'Duplication detection', definition: 'Org admins can block suggestions that match publicly available code to reduce licensing risk (Copilot Business/Enterprise).' },
      { term: 'Responsible AI principles', definition: 'Fairness, Reliability & Safety, Privacy & Security, Inclusiveness, Transparency, Accountability — Microsoft\'s six principles applied to all AI products.' },
      { term: 'Developer responsibility', definition: 'Copilot is an assistant, not an authority. Developers must review, test, and take ownership of all accepted suggestions.' },
    ],
  },
];

// ─── GH-600 ───────────────────────────────────────────────────────────────────

const gh600Meta: ExamMeta = {
  code: 'GH-600',
  title: 'GitHub Advanced Security',
  passingScore: 700,
  questionCount: '40–60',
  duration: '120 minutes',
  learnPath: 'https://learn.microsoft.com/en-us/credentials/certifications/github-advanced-security/',
  domains: [
    { name: 'Describe GitHub Advanced Security features', weight: '20–25%' },
    { name: 'Configure and use code scanning', weight: '20–25%' },
    { name: 'Configure and use secret scanning', weight: '15–20%' },
    { name: 'Configure and use Dependabot', weight: '15–20%' },
    { name: 'Security policies and best practices', weight: '20–25%' },
  ],
};

const gh600Sections: CheatsheetSection[] = [
  {
    icon: <Shield className="h-5 w-5" />,
    title: 'Code Scanning & CodeQL',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/configure-code-scanning/',
    items: [
      { term: 'Code scanning', definition: 'Automated SAST using CodeQL or third-party tools. Results appear as annotations on PRs and in the Security tab.' },
      { term: 'CodeQL', definition: 'GitHub\'s semantic analysis engine. Treats code as data; developers write queries to find vulnerability patterns (SQL injection, XSS, etc.).' },
      { term: 'SARIF', definition: 'Static Analysis Results Interchange Format — the open standard used to import results from any SAST tool into GitHub code scanning.' },
      { term: 'Default setup vs Advanced setup', definition: 'Default setup auto-configures CodeQL with no YAML needed. Advanced setup uses a workflow YAML for full control over languages, queries, and schedules.' },
      { term: 'Copilot Autofix', definition: 'AI-generated fix suggestions that appear alongside code scanning alerts, helping developers resolve vulnerabilities faster.' },
      { term: 'Alert dismissal', definition: 'Alerts can be dismissed as "Won\'t fix", "False positive", or "Used in tests" with a mandatory reason — creating an audit trail.' },
    ],
  },
  {
    icon: <Lock className="h-5 w-5" />,
    title: 'Secret Scanning & Push Protection',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/configure-secret-scanning/',
    items: [
      { term: 'Secret scanning', definition: 'Scans repo content and history for supported secret patterns (API keys, tokens, certificates). Alerts repo admins on detection.' },
      { term: 'Push protection', definition: 'Blocks a `git push` before upload if a supported secret is detected — prevents secrets ever reaching the remote history.' },
      { term: 'Partner program', definition: 'GitHub notifies partner providers (AWS, Azure, GCP, Stripe, etc.) when their secrets are detected in public repos; partners may auto-revoke.' },
      { term: 'Custom patterns', definition: 'Org/enterprise admins can define custom regex patterns to detect organisation-specific secrets not covered by default patterns.' },
      { term: 'Validity checks', definition: 'For select providers, GitHub can check whether a detected secret is still active/valid, prioritising truly dangerous leaks.' },
    ],
  },
  {
    icon: <Database className="h-5 w-5" />,
    title: 'Dependabot & Dependency Management',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/configure-dependabot-security-updates/',
    items: [
      { term: 'Dependency graph', definition: 'Parses manifest/lock files to map all direct and transitive dependencies. Foundation for Dependabot alerts and SBOM export.' },
      { term: 'Dependabot alerts', definition: 'Notifies maintainers when a dependency has a known CVE (sourced from GitHub Advisory Database). Does not auto-create PRs.' },
      { term: 'Dependabot security updates', definition: 'Automatically opens PRs to update vulnerable dependencies to the minimum safe patched version.' },
      { term: 'Dependabot version updates', definition: 'Keeps all dependencies up-to-date on a schedule regardless of CVEs. Configured via `.github/dependabot.yml`.' },
      { term: 'Dependency review', definition: 'PR check showing new/removed packages and flagging introduced CVEs — blocks merging risky dependency changes.' },
      { term: 'SBOM export', definition: 'Export the dependency graph as an SBOM in SPDX or CycloneDX format from the Insights → Dependency graph tab.' },
    ],
  },
  {
    icon: <Settings className="h-5 w-5" />,
    title: 'Security Policies & Organisation Controls',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/maintain-secure-repository-github/',
    items: [
      { term: 'Security policy (SECURITY.md)', definition: 'Describes responsible disclosure process. GitHub surfaces it in the Security tab and on the new-issue page.' },
      { term: 'Security advisories', definition: 'Private workspace for coordinated disclosure — collaborate on a fix, request a CVE ID, create a private fork, then publish.' },
      { term: 'Branch protection rules', definition: 'Require status checks, reviews, signed commits, and up-to-date branches. Block force-pushes and deletions.' },
      { term: 'CODEOWNERS', definition: 'Maps file paths to owners who are auto-added as required reviewers when those files are modified in a PR.' },
      { term: 'GitHub Actions allowed actions', definition: 'Org/repo admins can restrict workflows to: all actions, local-only, verified creators, or a custom allow-list.' },
      { term: 'OIDC federation', definition: 'Authenticate workflows to cloud providers using short-lived OIDC tokens — no long-lived secrets stored in GitHub.' },
    ],
  },
];

// ─── GH-900 ───────────────────────────────────────────────────────────────────

const gh900Meta: ExamMeta = {
  code: 'GH-900',
  title: 'GitHub Administration',
  passingScore: 700,
  questionCount: '45–65',
  duration: '120 minutes',
  learnPath: 'https://learn.microsoft.com/en-us/credentials/certifications/github-administrator/',
  domains: [
    { name: 'Support GitHub Enterprise for users and key stakeholders', weight: '15–20%' },
    { name: 'Manage user identities and GitHub authentication', weight: '15–20%' },
    { name: 'Describe how GitHub is deployed, distributed, and licensed', weight: '10–15%' },
    { name: 'Manage access and permissions based on membership', weight: '20–25%' },
    { name: 'Enable secure software development and ensure compliance', weight: '15–20%' },
    { name: 'Build reusable automation for the enterprise', weight: '15–20%' },
  ],
};

const gh900Sections: CheatsheetSection[] = [
  {
    icon: <GitMerge className="h-5 w-5" />,
    title: 'GitHub Actions Fundamentals',
    learnUrl: 'https://learn.microsoft.com/en-us/training/paths/automate-workflow-github-actions/',
    items: [
      { term: 'Workflow', definition: 'YAML file in `.github/workflows/`. Triggered by events (push, PR, schedule, workflow_dispatch, etc.) and made up of one or more jobs.' },
      { term: 'Job', definition: 'A set of steps that run on the same runner. Jobs run in parallel by default; use `needs:` to create sequential dependencies.' },
      { term: 'Step', definition: 'Individual task within a job — either a `run:` shell command or a `uses:` action reference.' },
      { term: 'Runner', definition: 'The execution environment for a job. GitHub-hosted runners (Ubuntu, Windows, macOS) or self-hosted runners on your own infrastructure.' },
      { term: 'GITHUB_TOKEN', definition: 'Auto-generated short-lived token scoped to the repository. Use `permissions:` to follow least-privilege.' },
      { term: 'Matrix strategy', definition: 'Fan out a single job across multiple configurations (OS, language version). Up to 256 combinations per workflow.' },
      { term: 'Reusable workflows', definition: 'A workflow that exposes `on: workflow_call`. Called from another workflow\'s job using `uses: owner/repo/.github/workflows/file.yml@ref`.' },
      { term: 'Environments', definition: 'Named deployment targets (e.g. production) with protection rules: required reviewers, wait timers, branch restrictions, and scoped secrets.' },
    ],
  },
  {
    icon: <Terminal className="h-5 w-5" />,
    title: 'GitHub Codespaces',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/code-with-github-codespaces/',
    items: [
      { term: 'Codespace', definition: 'A cloud-hosted VS Code (browser or local) development environment backed by a Dev Container. Fully isolated, disposable, and shareable.' },
      { term: 'devcontainer.json', definition: 'Configuration file at `.devcontainer/devcontainer.json` specifying the base image, tools, VS Code extensions, port forwarding, and lifecycle scripts.' },
      { term: 'Prebuilds', definition: 'Pre-execute the Dev Container build on a schedule; new Codespaces restore the cached prebuild instead of building from scratch — seconds vs minutes.' },
      { term: 'Machine types', definition: '2, 4, 8, 16, or 32 vCPUs with proportional RAM. Billed per compute-hour; idle codespaces billed at storage rate only.' },
      { term: 'Codespace secrets', definition: 'Repository-level or user-level secrets injected as environment variables into the Codespace — not stored in `.devcontainer` files.' },
      { term: 'Port forwarding', definition: 'A service running in the Codespace (e.g. localhost:3000) can be forwarded as a public or private URL for previewing or sharing.' },
    ],
  },
  {
    icon: <Package className="h-5 w-5" />,
    title: 'GitHub Packages & Releases',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/introduction-to-github-packages/',
    items: [
      { term: 'GitHub Container Registry (ghcr.io)', definition: 'OCI-compatible Docker registry. Push/pull images using standard Docker CLI. Supports visibility (private/public) and version tags.' },
      { term: 'GitHub Packages registries', definition: 'Supports npm, Maven, Gradle, NuGet, RubyGems, and containers — all authenticated with the GITHUB_TOKEN.' },
      { term: 'GitHub Releases', definition: 'GitHub-layer construct on a Git tag. Adds release notes, downloadable binary assets, `latest`/`pre-release` flag, and auto-generated changelogs.' },
      { term: 'Artifacts', definition: 'Files produced by a workflow job, stored temporarily (default 90 days, configurable). Use `actions/upload-artifact` and `actions/download-artifact`.' },
      { term: 'Semantic versioning (SemVer)', definition: 'MAJOR.MINOR.PATCH convention. Breaking change = MAJOR, new feature = MINOR, bug fix = PATCH.' },
    ],
  },
  {
    icon: <Layers className="h-5 w-5" />,
    title: 'Projects, Repository Management & Administration',
    learnUrl: 'https://learn.microsoft.com/en-us/training/modules/manage-work-github-projects/',
    items: [
      { term: 'GitHub Projects (v2)', definition: 'Flexible project boards linked to issues and PRs. Supports table, board, and roadmap layouts with custom fields (priority, iteration, size, etc.).' },
      { term: 'Issue templates', definition: 'YAML-based or Markdown templates in `.github/ISSUE_TEMPLATE/` that structure bug reports, feature requests, etc.' },
      { term: 'Branch protection rules', definition: 'Require PRs, status checks, signed commits, linear history, and up-to-date branches. Block force-pushes and deletions on named branches.' },
      { term: 'Repository rulesets', definition: 'Newer, more flexible successor to branch protection rules. Supports layered targeting (by ref pattern) and can target multiple repos at once.' },
      { term: 'Organisation roles', definition: 'Owner (full admin), Member (default), Billing manager. Outside collaborators can be added per-repository without org membership.' },
      { term: 'Team permissions', definition: 'Teams can be granted Read, Triage, Write, Maintain, or Admin permissions on repositories. Nested team inheritance is supported.' },
      { term: 'GitHub Enterprise Cloud vs Server', definition: 'Cloud: SaaS managed by GitHub. Server (GHES): Self-hosted on-premises or private cloud. Enterprise Managed Users (EMU) adds IdP-provisioned identities.' },
    ],
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

const tabConfig: Record<Tab, { sections: CheatsheetSection[]; meta: ExamMeta; color: string; quizPath: string }> = {
  'az-900': { sections: az900Sections, meta: az900Meta, color: 'blue', quizPath: '/quiz' },
  'ab-900': { sections: ab900Sections, meta: ab900Meta, color: 'purple', quizPath: '/ab-900-quiz' },
  'az-102': { sections: az102Sections, meta: az102Meta, color: 'teal', quizPath: '/az-102-quiz' },
  'az-204': { sections: az204Sections, meta: az204Meta, color: 'orange', quizPath: '/az-204-quiz' },
  'gh-300': { sections: gh300Sections, meta: gh300Meta, color: 'indigo', quizPath: '/gh-300-quiz' },
  'gh-600': { sections: gh600Sections, meta: gh600Meta, color: 'red', quizPath: '/gh-600-quiz' },
  'gh-900': { sections: gh900Sections, meta: gh900Meta, color: 'emerald', quizPath: '/gh-900-quiz' },
};

const TABS: { id: Tab; label: string }[] = [
  { id: 'az-900', label: 'AZ-900' },
  { id: 'ab-900', label: 'AB-900' },
  { id: 'az-102', label: 'AZ-102' },
  { id: 'az-204', label: 'AZ-204' },
  { id: 'gh-300', label: 'GH-300' },
  { id: 'gh-600', label: 'GH-600' },
  { id: 'gh-900', label: 'GH-900' },
];

const MODULES_PER_PAGE = 9;

export default function LearnPage() {
  const [activeTab, setActiveTab] = useState<Tab>('az-900');
  const [msLearnModules, setMsLearnModules] = useState<MSLearnModule[]>([]);
  const [modulesLoading, setModulesLoading] = useState(false);
  const [modulePage, setModulePage] = useState(1);

  // Fetch live MS Learn modules whenever the active cert tab changes
  useEffect(() => {
    setModulesLoading(true);
    setMsLearnModules([]);
    setModulePage(1);
    const ctrl = new AbortController();
    fetch(`/api/ms-learn?cert=${activeTab}`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : []))
      .then((data: MSLearnModule[]) => { setMsLearnModules(data); setModulesLoading(false); })
      .catch(() => { setModulesLoading(false); });
    return () => ctrl.abort();
  }, [activeTab]);

  const { sections, meta, color, quizPath } = tabConfig[activeTab];
  const colors = colorMap[color];

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Page Header */}
      <div className="mb-10 text-center">
        <div className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${colors.iconBg}`}>
          <BookOpen className={`h-8 w-8 ${colors.icon}`} />
        </div>
        <h1 className="mb-3 text-4xl font-bold text-gray-900 dark:text-gray-100">
          Exam Cheatsheets
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-gray-400">
          Quick-reference guides covering key concepts, terminology, and Microsoft Learn links for each certification exam.
        </p>
      </div>

      {/* Tab Selector */}
      <div className="mx-auto mb-8 max-w-xl">
        <div className="flex rounded-xl border dark:border-gray-700 bg-gray-100 dark:bg-gray-800 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? colorMap[tabConfig[tab.id].color].tabActive
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Exam Overview Card ── */}
      <div className="mx-auto mb-10 max-w-5xl">
        <div className={`rounded-xl border-2 ${colors.border} bg-white dark:bg-gray-800 overflow-hidden`}>
          {/* Header row */}
          <div className={`px-6 py-4 ${colors.iconBg} border-b dark:border-gray-700 flex flex-wrap items-center justify-between gap-3`}>
            <div>
              <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${colors.badge}`}>
                {activeTab === 'az-900' || activeTab === 'ab-900' ? 'Fundamentals' : activeTab === 'az-102' ? 'Administrator' : 'Developer'}
              </span>
              <h2 className="mt-1 text-xl font-bold text-gray-900 dark:text-gray-100">
                {meta.code} — {meta.title}
              </h2>
            </div>
            <a
              href={meta.learnPath}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-1.5 text-sm font-medium ${colors.learnLink} transition-colors`}
            >
              <span>Official Microsoft Learn Page</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Exam stats */}
          <div className="grid grid-cols-2 gap-px bg-gray-100 dark:bg-gray-700 sm:grid-cols-4">
            {[
              { label: 'Passing Score', value: `${meta.passingScore} / 1000` },
              { label: 'Questions', value: meta.questionCount },
              { label: 'Duration', value: meta.duration },
              { label: 'Price (USD)', value: '$165' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white dark:bg-gray-800 px-5 py-4 text-center">
                <div className="text-lg font-bold text-gray-900 dark:text-gray-100">{value}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{label}</div>
              </div>
            ))}
          </div>

          {/* Domains */}
          <div className="px-6 py-4">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
              Exam Domains & Weights
            </h3>
            <div className="grid gap-2 sm:grid-cols-2">
              {meta.domains.map((d) => (
                <div key={d.name} className="flex items-center justify-between rounded-lg bg-gray-50 dark:bg-gray-700/50 px-4 py-2.5">
                  <span className="text-sm text-gray-700 dark:text-gray-300">{d.name}</span>
                  <span className={`ml-3 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors.badge}`}>
                    {d.weight}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Cheatsheet Sections Grid ── */}
      <div className="mx-auto max-w-5xl grid gap-6 md:grid-cols-2">
        {sections.map((section) => (
          <div
            key={section.title}
            className="rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm overflow-hidden flex flex-col"
          >
            {/* Section Header */}
            <div className={`flex items-center justify-between gap-2 px-5 py-3.5 ${colors.iconBg} border-b dark:border-gray-700`}>
              <div className="flex items-center gap-2">
                <span className={colors.icon}>{section.icon}</span>
                <h3 className="font-bold text-gray-900 dark:text-gray-100">{section.title}</h3>
              </div>
              <a
                href={section.learnUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1 text-xs font-medium ${colors.learnLink} transition-colors whitespace-nowrap`}
                title="Open on Microsoft Learn"
              >
                MS Learn <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Terms */}
            <div className="divide-y dark:divide-gray-700 flex-1">
              {section.items.map((item) => (
                <div key={item.term} className="px-5 py-3">
                  <div className={`mb-0.5 text-sm font-semibold ${colors.termText}`}>
                    {item.term}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                    {item.definition}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ── MS Learn Live Modules ── */}
      <div className="mx-auto mt-10 max-w-5xl">
        <div className="mb-4 flex items-center gap-2">
          <BookOpen className={`h-4 w-4 ${colors.icon}`} />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            MS Learn Modules
          </h3>
          <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${colors.badge}`}>
            Live
          </span>
        </div>

        {/* Loading skeleton */}
        {modulesLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="animate-pulse rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 p-4"
              >
                <div className="mb-2 h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-700" />
                <div className="mb-1 h-3 w-full rounded bg-gray-100 dark:bg-gray-600" />
                <div className="h-3 w-5/6 rounded bg-gray-100 dark:bg-gray-600" />
              </div>
            ))}
          </div>
        )}

        {/* Module cards */}
        {!modulesLoading && msLearnModules.length > 0 && (() => {
          const totalPages = Math.ceil(msLearnModules.length / MODULES_PER_PAGE);
          const pageStart = (modulePage - 1) * MODULES_PER_PAGE;
          const pageEnd = Math.min(pageStart + MODULES_PER_PAGE, msLearnModules.length);
          const pageMods = msLearnModules.slice(pageStart, pageEnd);
          return (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {pageMods.map((mod) => (
                  <a
                    key={mod.id}
                    href={mod.learnUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`group flex flex-col rounded-xl border dark:border-gray-700 bg-white dark:bg-gray-800 p-4 transition-shadow hover:shadow-md`}
                  >
                    <div className="mb-2 flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 leading-snug line-clamp-2 group-hover:underline">
                        {mod.title}
                      </span>
                      {mod.durationInMinutes > 0 && (
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${colors.badge}`}>
                          {mod.durationInMinutes} min
                        </span>
                      )}
                    </div>
                    <p className="flex-1 text-xs text-gray-500 dark:text-gray-400 leading-relaxed line-clamp-3">
                      {mod.summary}
                    </p>
                    <div className={`mt-3 inline-flex items-center gap-1 text-xs font-medium ${colors.learnLink}`}>
                      Open on MS Learn <ExternalLink className="h-3 w-3" />
                    </div>
                  </a>
                ))}
              </div>

              {/* Pagination controls */}
              {totalPages > 1 && (
                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    Showing {pageStart + 1}–{pageEnd} of {msLearnModules.length} modules
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setModulePage((p) => p - 1)}
                      disabled={modulePage === 1}
                      className="flex items-center gap-1 rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Previous
                    </button>
                    <span className="min-w-[5rem] text-center text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Page {modulePage} / {totalPages}
                    </span>
                    <button
                      onClick={() => setModulePage((p) => p + 1)}
                      disabled={modulePage === totalPages}
                      className="flex items-center gap-1 rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-1.5 text-xs font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          );
        })()}

        {/* Empty state */}
        {!modulesLoading && msLearnModules.length === 0 && (
          <p className="text-sm text-gray-400 dark:text-gray-500">
            No modules available right now — check back later.
          </p>
        )}
      </div>

      {/* ── Study Tip Banner ── */}
      <div className="mx-auto mt-10 max-w-5xl rounded-xl border dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-6">
        <h4 className="mb-2 font-semibold text-gray-900 dark:text-gray-100">Study Tip</h4>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Review this cheatsheet to solidify the key terms, then take the practice quiz to identify weak areas.
          Use the <strong className="text-gray-700 dark:text-gray-300">MS Learn</strong> links on each section for deeper reading on the official Microsoft documentation.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <a
            href={quizPath}
            className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-colors ${colors.quizBtn}`}
          >
            Take {meta.code} Practice Quiz
          </a>
          <a
            href={meta.learnPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg border dark:border-gray-600 bg-white dark:bg-gray-800 px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            Official {meta.code} Certification Page
            <ExternalLink className="h-4 w-4" />
          </a>
          {TABS.filter((t) => t.id !== activeTab).map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className="inline-flex items-center gap-2 rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-800 px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// Made with Bob
