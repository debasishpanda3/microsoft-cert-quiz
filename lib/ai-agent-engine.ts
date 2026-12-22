/**
 * lib/ai-agent-engine.ts
 *
 * Full-featured AI Agent Chatbot Engine with complete knowledge of all
 * Anthropic, Microsoft Learn, Azure AI, GitHub, and Power Platform exams and questions.
 */

import { EXAMS_REGISTRY, ALL_EXAMS, ExamMeta } from './exam-registry';
import { QUESTION_BANKS } from './exam-question-banks';
import { Question } from '@/types';

const questionsOf = (exam: ExamMeta): Question[] => QUESTION_BANKS[exam.id] ?? [];

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: number;
  matchedQuestion?: {
    certCode: string;
    certTitle: string;
    question: string;
    correctOption: string;
    options: string[];
    explanation: string;
    topic: string;
    quizHref: string;
  };
  quizPrompt?: {
    certId: string;
    certCode: string;
    questionId: string;
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  };
  suggestedActions?: Array<{ label: string; action: string }>;
}

export interface ChatSessionState {
  pendingQuizQuestion?: {
    certId: string;
    certCode: string;
    questionId: string;
    correctAnswer: number;
    explanation: string;
    options: string[];
  };
}

// ─── Tokenizer & Scorer ───────────────────────────────────────────────────────

function tokenise(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function scoreMatch(text: string, queryTokens: string[]): number {
  const lower = text.toLowerCase();
  let score = 0;
  for (const token of queryTokens) {
    if (lower.includes(token)) score += 1;
    if (new RegExp(`\\b${token}\\b`).test(lower)) score += 0.8;
  }
  return score;
}

// Flatten all questions with metadata
interface IndexedQuestion {
  certMeta: ExamMeta;
  question: Question;
}

const ALL_INDEXED_QUESTIONS: IndexedQuestion[] = [];
for (const exam of ALL_EXAMS) {
  for (const q of questionsOf(exam)) {
    ALL_INDEXED_QUESTIONS.push({ certMeta: exam, question: q });
  }
}

// ─── Query Intent Classifier ──────────────────────────────────────────────────

type QueryIntent = 'quiz_request' | 'answer_check' | 'cheatsheet_request' | 'question_search' | 'general_qa';

function detectIntent(input: string, sessionState: ChatSessionState): QueryIntent {
  const lower = input.toLowerCase().trim();

  // If there is an active pending quiz question and user types an option like "A", "1", or text
  if (sessionState.pendingQuizQuestion) {
    if (/^[a-d1-4]$/i.test(lower) || /^(option\s+[a-d1-4]|choice\s+[a-d1-4])/i.test(lower)) {
      return 'answer_check';
    }
  }

  if (
    lower.startsWith('quiz me') ||
    lower.startsWith('test me') ||
    lower.includes('give me a question') ||
    lower.includes('practice question') ||
    lower.includes('random question')
  ) {
    return 'quiz_request';
  }

  if (
    lower.startsWith('cheatsheet') ||
    lower.includes('study sheet') ||
    lower.includes('summary of') ||
    lower.includes('cheat sheet')
  ) {
    return 'cheatsheet_request';
  }

  return 'question_search';
}

// ─── Chatbot Core Logic ───────────────────────────────────────────────────────

export function processUserMessage(
  userText: string,
  sessionState: ChatSessionState = {}
): { reply: ChatMessage; updatedState: ChatSessionState } {
  const intent = detectIntent(userText, sessionState);
  const now = Date.now();
  const id = `msg-${now}-${Math.random().toString(36).substring(2, 7)}`;

  // 1. Handling User's Answer to an active Quiz Question
  if (intent === 'answer_check' && sessionState.pendingQuizQuestion) {
    const pending = sessionState.pendingQuizQuestion;
    const clean = userText.trim().toLowerCase().replace(/^(option|choice)\s*/i, '');
    let selectedIdx = -1;

    if (clean === 'a' || clean === '1') selectedIdx = 0;
    else if (clean === 'b' || clean === '2') selectedIdx = 1;
    else if (clean === 'c' || clean === '3') selectedIdx = 2;
    else if (clean === 'd' || clean === '4') selectedIdx = 3;

    const isCorrect = selectedIdx === pending.correctAnswer;
    const letter = String.fromCharCode(65 + pending.correctAnswer);
    const correctText = pending.options[pending.correctAnswer];

    const responseText = isCorrect
      ? `🎯 **Correct!** Excellent job!\n\n` +
        `**Correct Answer:** Option ${letter}: *"${correctText}"*\n\n` +
        `**Explanation:** ${pending.explanation}\n\n` +
        `Would you like another question or want to explore a specific exam domain?`
      : `❌ **Not quite.**\n\n` +
        `**Correct Answer:** Option ${letter}: *"${correctText}"*\n\n` +
        `**Explanation:** ${pending.explanation}\n\n` +
        `*Study Tip:* Re-read the key points for **${pending.certCode}** to solidify this concept.`;

    const reply: ChatMessage = {
      id,
      sender: 'assistant',
      text: responseText,
      timestamp: now,
      suggestedActions: [
        { label: `Another ${pending.certCode} Question`, action: `quiz me on ${pending.certCode}` },
        { label: 'View Cheatsheet', action: `cheatsheet for ${pending.certCode}` },
        { label: 'Anthropic Question', action: 'quiz me on Claude Prompt Eng' },
        { label: 'Azure AI Question', action: 'quiz me on AI-102' },
      ],
    };

    return { reply, updatedState: { ...sessionState, pendingQuizQuestion: undefined } };
  }

  // 2. Handling "Quiz me" requests
  if (intent === 'quiz_request') {
    const tokens = tokenise(userText);
    let targetExam: ExamMeta | undefined;

    for (const exam of ALL_EXAMS) {
      if (
        userText.toLowerCase().includes(exam.code.toLowerCase()) ||
        userText.toLowerCase().includes(exam.id.toLowerCase())
      ) {
        targetExam = exam;
        break;
      }
    }

    // Default to a random exam if not specified
    if (!targetExam) {
      const candidates = ALL_EXAMS.filter((e) => questionsOf(e).length > 0);
      targetExam = candidates[Math.floor(Math.random() * candidates.length)];
    }

    const qList = questionsOf(targetExam);
    const pickedQ = qList[Math.floor(Math.random() * qList.length)];

    const optionsFormatted = pickedQ.options
      .map((opt, i) => `**${String.fromCharCode(65 + i)}.** ${opt}`)
      .join('\n');

    const replyText =
      `📝 **Practice Question — [${targetExam.code}] ${targetExam.title}**\n\n` +
      `**Topic:** ${pickedQ.topic}\n\n` +
      `**Question:**\n${pickedQ.question}\n\n` +
      `${optionsFormatted}\n\n` +
      `*Reply with **A, B, C, or D** to test your answer!*`;

    const reply: ChatMessage = {
      id,
      sender: 'assistant',
      text: replyText,
      timestamp: now,
      quizPrompt: {
        certId: targetExam.id,
        certCode: targetExam.code,
        questionId: pickedQ.id,
        question: pickedQ.question,
        options: pickedQ.options,
        correctAnswer: pickedQ.correctAnswer,
        explanation: pickedQ.explanation,
      },
      suggestedActions: pickedQ.options.map((_, i) => ({
        label: `Option ${String.fromCharCode(65 + i)}`,
        action: String.fromCharCode(65 + i),
      })),
    };

    const updatedState: ChatSessionState = {
      ...sessionState,
      pendingQuizQuestion: {
        certId: targetExam.id,
        certCode: targetExam.code,
        questionId: pickedQ.id,
        correctAnswer: pickedQ.correctAnswer,
        explanation: pickedQ.explanation,
        options: pickedQ.options,
      },
    };

    return { reply, updatedState };
  }

  // 3. Handling Cheatsheet summaries
  if (intent === 'cheatsheet_request') {
    let targetExam: ExamMeta | undefined;
    for (const exam of ALL_EXAMS) {
      if (
        userText.toLowerCase().includes(exam.code.toLowerCase()) ||
        userText.toLowerCase().includes(exam.id.toLowerCase())
      ) {
        targetExam = exam;
        break;
      }
    }

    if (!targetExam) {
      targetExam = EXAMS_REGISTRY['anthropic-prompt-eng'];
    }

    const topicsList = targetExam.topics.map((t) => `• **${t}**`).join('\n');
    const summaryText =
      `📖 **Cheatsheet Overview — [${targetExam.code}] ${targetExam.title}**\n\n` +
      `**Category:** ${targetExam.category} | **Level:** ${targetExam.level}\n` +
      `**Exam Format:** ${questionsOf(targetExam).length} Practice Questions | ~${targetExam.durationMinutes} min | Pass: ${targetExam.passingScore}/1000\n\n` +
      `**Core Domains Tested:**\n${topicsList}\n\n` +
      `**Overview:**\n${targetExam.description}\n\n` +
      `👉 [Start Full Quiz](${targetExam.quizHref}) | [Official Documentation](${targetExam.docUrl})`;

    const reply: ChatMessage = {
      id,
      sender: 'assistant',
      text: summaryText,
      timestamp: now,
      suggestedActions: [
        { label: `Take ${targetExam.code} Quiz`, action: `quiz me on ${targetExam.code}` },
        { label: 'Anthropic Prompt Engineering', action: 'cheatsheet for Claude Prompt Eng' },
        { label: 'Azure AI-102 Cheatsheet', action: 'cheatsheet for AI-102' },
        { label: 'Model Context Protocol (MCP)', action: 'cheatsheet for MCP' },
      ],
    };

    return { reply, updatedState: sessionState };
  }

  // 4. Searching Questions & Semantic Answering
  const tokens = tokenise(userText);
  if (tokens.length === 0) {
    const reply: ChatMessage = {
      id,
      sender: 'assistant',
      text: `Hello! I am your **AI Certification Copilot**. I have full knowledge of all **Anthropic** and **Microsoft Learn / Azure AI** certifications, exams, and question banks.\n\nAsk me any concept, search for questions, or ask me to quiz you on any exam!`,
      timestamp: now,
      suggestedActions: [
        { label: '🎯 Quiz me on Claude API', action: 'quiz me on Claude API' },
        { label: '💡 Quiz me on AI-102', action: 'quiz me on AI-102' },
        { label: '⚡ What is MCP?', action: 'What is Model Context Protocol in Anthropic?' },
        { label: '🛡️ Constitutional AI', action: 'Explain Constitutional AI in Anthropic' },
      ],
    };
    return { reply, updatedState: sessionState };
  }

  // Score all questions
  const scoredQuestions = ALL_INDEXED_QUESTIONS.map((item) => {
    const score =
      scoreMatch(item.question.question, tokens) * 3 +
      scoreMatch(item.question.explanation, tokens) * 2 +
      scoreMatch(item.question.topic, tokens) * 2.5 +
      scoreMatch(item.certMeta.title, tokens) * 2 +
      scoreMatch(item.certMeta.code, tokens) * 3;
    return { ...item, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scoredQuestions.length > 0) {
    const best = scoredQuestions[0];
    const letter = String.fromCharCode(65 + best.question.correctAnswer);
    const correctText = best.question.options[best.question.correctAnswer];

    const replyText =
      `💡 **Matched Exam Question — [${best.certMeta.code}] ${best.certMeta.title}**\n\n` +
      `**Domain:** ${best.question.topic}\n\n` +
      `**Question:**\n${best.question.question}\n\n` +
      `**Correct Answer:** Option ${letter}: **"${correctText}"**\n\n` +
      `**Deep Explanation:**\n${best.question.explanation}\n\n` +
      `🔗 [Practice this Quiz](${best.certMeta.quizHref}) | [Official Doc](${best.certMeta.docUrl})`;

    const reply: ChatMessage = {
      id,
      sender: 'assistant',
      text: replyText,
      timestamp: now,
      matchedQuestion: {
        certCode: best.certMeta.code,
        certTitle: best.certMeta.title,
        question: best.question.question,
        correctOption: `Option ${letter}: ${correctText}`,
        options: best.question.options,
        explanation: best.question.explanation,
        topic: best.question.topic,
        quizHref: best.certMeta.quizHref,
      },
      suggestedActions: [
        { label: `Quiz me on ${best.certMeta.code}`, action: `quiz me on ${best.certMeta.code}` },
        { label: 'More on this Topic', action: `Tell me more about ${best.question.topic}` },
        { label: 'Try Anthropic Question', action: 'quiz me on Claude Prompt Eng' },
        { label: 'Try Azure AI Question', action: 'quiz me on AI-900' },
      ],
    };

    return { reply, updatedState: sessionState };
  }

  // Fallback direct conversational answer
  const fallbackText =
    `I searched through our knowledge bank covering **38 Anthropic and Microsoft Learn certifications**.\n\n` +
    `For *"**${userText}**"*, here are recommended practice tracks you can try right now:\n\n` +
    `• **Anthropic Claude & MCP**: Prompt Engineering, Messages API & Tool Use, MCP Specialist, AI Safety\n` +
    `• **Azure AI & GenAI**: AI-900, AI-102, DP-100, DP-600, AI-050, AI-3019 (RAG Architecture)\n` +
    `• **GitHub & Azure Core**: AZ-900, AZ-102, AZ-204, GH-300, GH-600\n\n` +
    `What would you like to practice or learn?`;

  const reply: ChatMessage = {
    id,
    sender: 'assistant',
    text: fallbackText,
    timestamp: now,
    suggestedActions: [
      { label: '⚡ Practice Claude Prompt Eng', action: 'quiz me on Claude Prompt Eng' },
      { label: '🎯 Practice AI-102', action: 'quiz me on AI-102' },
      { label: '🔍 Explain MCP Protocol', action: 'What is Model Context Protocol in Anthropic?' },
      { label: '🧠 Explain Azure RAG', action: 'What is Azure AI Search RAG Architecture?' },
    ],
  };

  return { reply, updatedState: sessionState };
}
