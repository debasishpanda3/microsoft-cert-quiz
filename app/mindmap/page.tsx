'use client';

/**
 * app/mindmap/page.tsx
 *
 * Interactive radial mindmap showing cert topics and their questions.
 * Pure SVG — no external graph library.
 * Click a topic node to expand/collapse its question list below the map.
 */

import { useState, useMemo, memo } from 'react';
import { Question } from '@/types';
import az900Data from '@/data/microsoft/foundational/az-900-questions.json';
import ab900Data from '@/data/microsoft/foundational/ab-900-questions.json';
import az102Data from '@/data/microsoft/professional/az-102-questions.json';
import az204Data from '@/data/microsoft/professional/az-204-questions.json';

// ─── Data ─────────────────────────────────────────────────────────────────────

type CertId = 'az-900' | 'ab-900' | 'az-102' | 'az-204';

const CERT_DATA: Record<CertId, { label: string; subtitle: string; color: string; bg: string; questions: Question[] }> = {
  'az-900': {
    label: 'AZ-900',
    subtitle: 'Azure Fundamentals',
    color: '#0078d4',
    bg: '#e8f4fd',
    questions: az900Data.questions as Question[],
  },
  'ab-900': {
    label: 'AB-900',
    subtitle: 'Power Platform Fundamentals',
    color: '#742774',
    bg: '#f3e8f3',
    questions: ab900Data.questions as Question[],
  },
  'az-102': {
    label: 'AZ-102',
    subtitle: 'Azure Administrator',
    color: '#107c10',
    bg: '#e8f5e8',
    questions: az102Data.questions as Question[],
  },
  'az-204': {
    label: 'AZ-204',
    subtitle: 'Developing Solutions for Azure',
    color: '#ca5010',
    bg: '#fdf0e8',
    questions: az204Data.questions as Question[],
  },
};

const TABS: CertId[] = ['az-900', 'ab-900', 'az-102', 'az-204'];

// ─── SVG Mindmap ──────────────────────────────────────────────────────────────

const SVG_W = 760;
const SVG_H = 520;
const CX = SVG_W / 2;
const CY = SVG_H / 2;
const RING1 = 155; // topic node radius from centre
const RING2 = 280; // count bubble radius

interface TopicNode {
  topic: string;
  count: number;
  multiCount: number;
  scenarioCount: number;
  angle: number;     // radians
  x: number;
  y: number;
  bx: number;        // count bubble x
  by: number;
}

function buildNodes(questions: Question[]): TopicNode[] {
  const map = new Map<string, { total: number; multi: number; scenario: number }>();
  for (const q of questions) {
    const prev = map.get(q.topic) ?? { total: 0, multi: 0, scenario: 0 };
    map.set(q.topic, {
      total: prev.total + 1,
      multi: prev.multi + (q.type === 'multiple-choice' ? 1 : 0),
      scenario: prev.scenario + (q.scenario ? 1 : 0),
    });
  }
  const topics = [...map.keys()].sort();
  const n = topics.length;
  return topics.map((topic, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    const { total, multi, scenario } = map.get(topic)!;
    return {
      topic,
      count: total,
      multiCount: multi,
      scenarioCount: scenario,
      angle,
      x: CX + RING1 * Math.cos(angle),
      y: CY + RING1 * Math.sin(angle),
      bx: CX + RING2 * Math.cos(angle),
      by: CY + RING2 * Math.sin(angle),
    };
  });
}

// Wrap long topic labels at ~14 chars
function wrapLabel(text: string): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > 14 && cur) {
      lines.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

interface MindmapSVGProps {
  nodes: TopicNode[];
  color: string;
  certLabel: string;
  selected: string | null;
  onSelect: (topic: string) => void;
}

const MindmapSVG = memo(function MindmapSVG({ nodes, color, certLabel, selected, onSelect }: MindmapSVGProps) {
  return (
    <svg
      viewBox={`0 0 ${SVG_W} ${SVG_H}`}
      className="w-full max-w-3xl mx-auto select-none"
      style={{ fontFamily: 'inherit' }}
    >
      {/* Spokes */}
      {nodes.map((n) => (
        <line
          key={`spoke-${n.topic}`}
          x1={CX} y1={CY}
          x2={n.x} y2={n.y}
          stroke={selected === n.topic ? color : '#d2d0ce'}
          strokeWidth={selected === n.topic ? 2 : 1}
          strokeDasharray={selected === n.topic ? undefined : '4 3'}
        />
      ))}

      {/* Centre node */}
      <circle cx={CX} cy={CY} r={44} fill={color} />
      <text x={CX} y={CY - 7} textAnchor="middle" fill="#fff" fontSize={13} fontWeight={700}>
        {certLabel}
      </text>
      <text x={CX} y={CY + 9} textAnchor="middle" fill="rgba(255,255,255,0.8)" fontSize={9}>
        {nodes.length} topics
      </text>
      <text x={CX} y={CY + 22} textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize={9}>
        {nodes.reduce((s, n) => s + n.count, 0)} questions
      </text>

      {/* Topic nodes */}
      {nodes.map((n) => {
        const isSelected = selected === n.topic;
        const lines = wrapLabel(n.topic);
        const nodeR = 34;
        return (
          <g
            key={n.topic}
            onClick={() => onSelect(n.topic)}
            className="cursor-pointer"
          >
            {/* Glow ring on selected */}
            {isSelected && (
              <circle cx={n.x} cy={n.y} r={nodeR + 5}
                fill="none" stroke={color} strokeWidth={2} opacity={0.35} />
            )}
            <circle
              cx={n.x} cy={n.y} r={nodeR}
              fill={isSelected ? color : '#fff'}
              stroke={color}
              strokeWidth={isSelected ? 0 : 1.5}
            />
            {lines.map((line, li) => (
              <text
                key={li}
                x={n.x}
                y={n.y + (li - (lines.length - 1) / 2) * 12}
                textAnchor="middle"
                dominantBaseline="central"
                fill={isSelected ? '#fff' : '#201f1e'}
                fontSize={9.5}
                fontWeight={600}
              >
                {line}
              </text>
            ))}

            {/* Count bubble */}
            <circle cx={n.bx} cy={n.by} r={14}
              fill={isSelected ? color : '#f3f2f1'}
              stroke={color} strokeWidth={1.5} />
            <text x={n.bx} y={n.by} textAnchor="middle" dominantBaseline="central"
              fill={isSelected ? '#fff' : color} fontSize={10} fontWeight={700}>
              {n.count}
            </text>

            {/* Multi-choice dot */}
            {n.multiCount > 0 && (
              <circle
                cx={n.bx + 11}
                cy={n.by - 11}
                r={6}
                fill="#f59e0b"
              />
            )}
            {n.multiCount > 0 && (
              <text x={n.bx + 11} y={n.by - 11} textAnchor="middle"
                dominantBaseline="central" fill="#fff" fontSize={7} fontWeight={700}>
                {n.multiCount}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
});

// ─── Question list panel ──────────────────────────────────────────────────────

const QuestionList = memo(function QuestionList({ questions, color, topic }: { questions: Question[]; color: string; topic: string }) {
  const filtered = useMemo(
    () => questions.filter((q) => q.topic === topic),
    [questions, topic],
  );

  return (
    <div className="mx-auto mt-6 max-w-3xl">
      <div className="mb-3 flex items-center gap-2">
        <div className="h-3 w-3 rounded-full" style={{ background: color }} />
        <span className="text-sm font-bold text-gray-900 dark:text-gray-100">{topic}</span>
        <span className="rounded-full px-2 py-0.5 text-xs font-semibold text-white"
          style={{ background: color }}>{filtered.length} questions</span>
      </div>
      <div className="space-y-2.5">
        {filtered.map((q, i) => (
          <div
            key={q.id}
            className="rounded-lg border bg-white dark:bg-gray-800 p-4 shadow-sm"
            style={{ borderColor: '#e5e7eb' }}
          >
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-gray-400 dark:text-gray-500">Q{i + 1}</span>
              {q.type === 'multiple-choice' && (
                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-700">
                  Multi-select
                </span>
              )}
              {q.scenario && (
                <span className="rounded-full bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-600">
                  Scenario
                </span>
              )}
              <span className={`ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                (q.source ?? 'static') === 'dump'
                  ? 'bg-amber-50 text-amber-600'
                  : 'bg-gray-100 text-gray-500'
              }`}>
                {(q.source ?? 'static') === 'dump' ? 'Exam Dump' : 'Curated'}
              </span>
            </div>

            {q.scenario && (
              <p className="mb-2 rounded bg-blue-50 dark:bg-blue-900/20 border-l-2 px-3 py-2 text-xs leading-relaxed text-gray-600 dark:text-gray-400 italic"
                style={{ borderColor: color }}>
                {q.scenario}
              </p>
            )}

            <p className="text-sm font-medium leading-snug text-gray-900 dark:text-gray-100">
              {q.question}
            </p>

            <div className="mt-2.5 space-y-1">
              {q.options.map((opt, oi) => {
                const letter = ['A', 'B', 'C', 'D', 'E'][oi];
                const isCorrect = q.type === 'multiple-choice'
                  ? (q.correctAnswers ?? []).includes(oi)
                  : q.correctAnswer === oi;
                return (
                  <div key={oi} className="flex items-start gap-2 rounded px-2 py-1 text-xs"
                    style={isCorrect
                      ? { background: `${color}18`, border: `1px solid ${color}40` }
                      : { background: '#f9fafb', border: '1px solid #f3f4f6' }}>
                    <span className="shrink-0 rounded px-1 font-bold"
                      style={isCorrect
                        ? { background: color, color: '#fff' }
                        : { background: '#e5e7eb', color: '#6b7280' }}>
                      {letter}
                    </span>
                    <span className={isCorrect ? 'font-semibold text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}>
                      {opt}
                    </span>
                  </div>
                );
              })}
            </div>

            <p className="mt-2 text-xs leading-relaxed text-gray-500 dark:text-gray-400 italic">
              {q.explanation}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
});

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MindmapPage() {
  const [activeCert, setActiveCert] = useState<CertId>('az-900');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);

  const cert = CERT_DATA[activeCert];
  const nodes = useMemo(() => buildNodes(cert.questions), [cert.questions]);

  function handleTabChange(id: CertId) {
    setActiveCert(id);
    setSelectedTopic(null);
  }

  function handleTopicSelect(topic: string) {
    setSelectedTopic((prev) => (prev === topic ? null : topic));
  }

  return (
    <div className="container mx-auto px-4 py-10 max-w-5xl">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="mb-2 text-3xl font-bold text-gray-900 dark:text-gray-100">
          Topic Mindmaps
        </h1>
        <p className="mx-auto max-w-xl text-sm text-gray-500 dark:text-gray-400">
          Visual overview of exam topics and questions. Click a topic node to explore its questions.
        </p>
      </div>

      {/* Cert tabs */}
      <div className="mb-6 flex justify-center gap-2 flex-wrap">
        {TABS.map((id) => {
          const c = CERT_DATA[id];
          const active = id === activeCert;
          return (
            <button
              key={id}
              onClick={() => handleTabChange(id)}
              className="rounded-full px-4 py-1.5 text-sm font-bold transition-all border"
              style={active
                ? { background: c.color, color: '#fff', borderColor: c.color }
                : { background: '#fff', color: c.color, borderColor: c.color }}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      {/* Cert subtitle + legend */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{cert.label}</span>
          <span className="ml-2 text-xs text-gray-400">— {cert.subtitle}</span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-500">
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: cert.color }} />
            Topic node
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: cert.color, opacity: 0.4 }} />
            Question count
          </span>
          <span className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-amber-400" />
            Multi-select count
          </span>
        </div>
      </div>

      {/* Mindmap */}
      <div className="rounded-xl border bg-white dark:bg-gray-800 p-4 shadow-sm" style={{ borderColor: '#e5e7eb' }}>
        <MindmapSVG
          nodes={nodes}
          color={cert.color}
          certLabel={cert.label}
          selected={selectedTopic}
          onSelect={handleTopicSelect}
        />
      </div>

      {/* Instruction hint */}
      {!selectedTopic && (
        <p className="mt-3 text-center text-xs text-gray-400 dark:text-gray-500">
          Click any topic node to expand its questions ↑
        </p>
      )}

      {/* Question list */}
      {selectedTopic && (
        <QuestionList
          questions={cert.questions}
          color={cert.color}
          topic={selectedTopic}
        />
      )}
    </div>
  );
}

// Made with Bob
