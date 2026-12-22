'use client';

/**
 * components/home/RequestExam.tsx
 *
 * "Can't find your exam?" form. Saves the request via lib/exam-requests and confirms inline.
 */
import { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { saveExamRequest, MAX_EXAM_LENGTH, MAX_NOTE_LENGTH } from '@/lib/exam-requests';

export function RequestExam() {
  const [exam, setExam] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const result = saveExamRequest(exam, note);
    if (!result.ok) {
      setError(result.error);
      setSent('');
      return;
    }
    setError('');
    setSent(result.request.exam);
    setExam('');
    setNote('');
  }

  return (
    <section className="border-t border-white/10 bg-nf-bg px-[4%] py-10">
      <div className="mx-auto max-w-xl">
        <h2 className="text-lg font-bold text-white">Can&apos;t find your exam?</h2>
        <p className="mt-1 text-sm text-slate-400">Tell us which certification you want and we&apos;ll consider adding it.</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3">
          <div>
            <label htmlFor="request-exam" className="mb-1 block text-xs font-semibold text-slate-300">
              Exam name or code
            </label>
            <input
              id="request-exam"
              type="text"
              value={exam}
              onChange={(e) => setExam(e.target.value)}
              maxLength={MAX_EXAM_LENGTH}
              placeholder="e.g. AWS SAA-C03, CISSP, Terraform Associate"
              className="w-full rounded-lg border border-slate-700 bg-nf-surface px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500"
            />
          </div>
          <div>
            <label htmlFor="request-note" className="mb-1 block text-xs font-semibold text-slate-300">
              Notes <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <textarea
              id="request-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={MAX_NOTE_LENGTH}
              rows={2}
              placeholder="Vendor, topics you need, or why"
              className="w-full resize-none rounded-lg border border-slate-700 bg-nf-surface px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              title="Save your request in this browser"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              <Send className="h-4 w-4" /> Request exam
            </button>
            <p role="status" aria-live="polite" className="text-sm">
              {error && <span className="text-red-400">{error}</span>}
              {sent && (
                <span className="inline-flex items-center gap-1.5 text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" /> Requested &ldquo;{sent}&rdquo;
                </span>
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
