/**
 * lib/exam-question-banks.ts
 *
 * Static id -> questions map. Importing this pulls EVERY question bank into the bundle, so use it
 * only from server code and lazily loaded modules (e.g. the AI engine). Client pages that need one
 * exam should call loadExamQuestions() from lib/exam-question-loaders.ts instead.
 * Generated from the original registry; keep in sync with lib/exam-registry.ts.
 */
import type { Question } from '@/types';
import az900Data from '@/data/microsoft/foundational/az-900-questions.json';
import ab900Data from '@/data/microsoft/foundational/ab-900-questions.json';
import az102Data from '@/data/microsoft/professional/az-102-questions.json';
import az204Data from '@/data/microsoft/professional/az-204-questions.json';
import gh300Data from '@/data/microsoft/foundational/gh-300-questions.json';
import gh600Data from '@/data/microsoft/professional/gh-600-questions.json';
import gh900Data from '@/data/microsoft/professional/gh-900-questions.json';
import az104Data from '@/data/microsoft/professional/az-104-questions.json';
import awsSaaC03Data from '@/data/aws/professional/aws-saa-c03-questions.json';
import googleAceData from '@/data/google/professional/google-ace-questions.json';
import secPlusData from '@/data/comptia/foundational/comptia-security-plus-questions.json';
import antPeData from '@/data/anthropic/foundational/anthropic-prompt-eng-questions.json';
import antApiData from '@/data/anthropic/foundational/anthropic-claude-api-questions.json';
import antMcpData from '@/data/anthropic/professional/anthropic-mcp-spec-questions.json';
import antSafeData from '@/data/anthropic/professional/anthropic-ai-safety-questions.json';
import antAgentData from '@/data/anthropic/professional/anthropic-agentic-arch-questions.json';
import antCodeData from '@/data/anthropic/professional/anthropic-claude-code-questions.json';
import ai900Data from '@/data/microsoft/foundational/ai-900-questions.json';
import ai102Data from '@/data/microsoft/professional/ai-102-questions.json';
import dp100Data from '@/data/microsoft/professional/dp-100-questions.json';
import dp600Data from '@/data/microsoft/professional/dp-600-questions.json';
import ai050Data from '@/data/microsoft/professional/ai-050-questions.json';
import ai3002Data from '@/data/microsoft/professional/ai-3002-questions.json';
import ai3003Data from '@/data/microsoft/professional/ai-3003-questions.json';
import ai3004Data from '@/data/microsoft/professional/ai-3004-questions.json';
import ai3016Data from '@/data/microsoft/professional/ai-3016-questions.json';
import ai3017Data from '@/data/microsoft/professional/ai-3017-questions.json';
import ai3018Data from '@/data/microsoft/professional/ai-3018-questions.json';
import ai3019Data from '@/data/microsoft/professional/ai-3019-questions.json';
import ai3020Data from '@/data/microsoft/professional/ai-3020-questions.json';
import ai3021Data from '@/data/microsoft/professional/ai-3021-questions.json';
import ai3022Data from '@/data/microsoft/professional/ai-3022-questions.json';
import ai3023Data from '@/data/microsoft/professional/ai-3023-questions.json';
import ai3024Data from '@/data/microsoft/professional/ai-3024-questions.json';
import ai3025Data from '@/data/microsoft/professional/ai-3025-questions.json';
import ai3026Data from '@/data/microsoft/professional/ai-3026-questions.json';
import ai3027Data from '@/data/microsoft/professional/ai-3027-questions.json';
import ai3028Data from '@/data/microsoft/professional/ai-3028-questions.json';
import ai3029Data from '@/data/microsoft/professional/ai-3029-questions.json';
import ai3030Data from '@/data/microsoft/professional/ai-3030-questions.json';
import ai3031Data from '@/data/microsoft/professional/ai-3031-questions.json';
import ai3032Data from '@/data/microsoft/professional/ai-3032-questions.json';
import databricksDataEngineerAssocData from '@/data/databricks/foundational/databricks-data-engineer-assoc-questions.json';
import databricksGenAiEngineerData from '@/data/databricks/professional/databricks-genai-engineer-questions.json';
import sapS4HanaFundData from '@/data/sap/foundational/sap-s4hana-fund-questions.json';
import sapBtpDevData from '@/data/sap/professional/sap-btp-dev-questions.json';
import salesforceAiAssocData from '@/data/salesforce/foundational/salesforce-ai-assoc-questions.json';
import salesforceAiSpecData from '@/data/salesforce/professional/salesforce-ai-spec-questions.json';
import salesforceAdminData from '@/data/salesforce/foundational/salesforce-admin-questions.json';
import servicenowCsaData from '@/data/servicenow/foundational/servicenow-csa-questions.json';
import servicenowCadData from '@/data/servicenow/professional/servicenow-cad-questions.json';
import servicenowNowAssistData from '@/data/servicenow/professional/servicenow-now-assist-questions.json';

export const QUESTION_BANKS: Record<string, Question[]> = {
  'anthropic-prompt-eng': antPeData.questions as Question[],
  'anthropic-claude-api': antApiData.questions as Question[],
  'anthropic-mcp-spec': antMcpData.questions as Question[],
  'anthropic-ai-safety': antSafeData.questions as Question[],
  'anthropic-agentic-arch': antAgentData.questions as Question[],
  'anthropic-claude-code': antCodeData.questions as Question[],
  'ai-900': ai900Data.questions as Question[],
  'ai-102': ai102Data.questions as Question[],
  'dp-100': dp100Data.questions as Question[],
  'dp-600': dp600Data.questions as Question[],
  'ai-050': ai050Data.questions as Question[],
  'ai-3002': ai3002Data.questions as Question[],
  'ai-3003': ai3003Data.questions as Question[],
  'ai-3004': ai3004Data.questions as Question[],
  'ai-3016': ai3016Data.questions as Question[],
  'ai-3017': ai3017Data.questions as Question[],
  'ai-3018': ai3018Data.questions as Question[],
  'ai-3019': ai3019Data.questions as Question[],
  'ai-3020': ai3020Data.questions as Question[],
  'ai-3021': ai3021Data.questions as Question[],
  'ai-3022': ai3022Data.questions as Question[],
  'ai-3023': ai3023Data.questions as Question[],
  'ai-3024': ai3024Data.questions as Question[],
  'ai-3025': ai3025Data.questions as Question[],
  'ai-3026': ai3026Data.questions as Question[],
  'ai-3027': ai3027Data.questions as Question[],
  'ai-3028': ai3028Data.questions as Question[],
  'ai-3029': ai3029Data.questions as Question[],
  'ai-3030': ai3030Data.questions as Question[],
  'ai-3031': ai3031Data.questions as Question[],
  'ai-3032': ai3032Data.questions as Question[],
  'databricks-data-engineer-assoc': databricksDataEngineerAssocData.questions as Question[],
  'databricks-genai-engineer': databricksGenAiEngineerData.questions as Question[],
  'sap-s4hana-fund': sapS4HanaFundData.questions as Question[],
  'sap-btp-dev': sapBtpDevData.questions as Question[],
  'salesforce-ai-assoc': salesforceAiAssocData.questions as Question[],
  'salesforce-ai-spec': salesforceAiSpecData.questions as Question[],
  'salesforce-admin': salesforceAdminData.questions as Question[],
  'servicenow-csa': servicenowCsaData.questions as Question[],
  'servicenow-cad': servicenowCadData.questions as Question[],
  'servicenow-now-assist': servicenowNowAssistData.questions as Question[],
  'az-900': az900Data.questions as Question[],
  'az-102': az102Data.questions as Question[],
  'az-204': az204Data.questions as Question[],
  'ab-900': ab900Data.questions as Question[],
  'gh-300': gh300Data.questions as Question[],
  'gh-600': gh600Data.questions as Question[],
  'gh-900': gh900Data.questions as Question[],
  'az-104': az104Data.questions as Question[],
  'aws-saa-c03': awsSaaC03Data.questions as Question[],
  'google-ace': googleAceData.questions as Question[],
  'comptia-security-plus': secPlusData.questions as Question[],
};
