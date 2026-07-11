'use client';

import { useEffect, useMemo, useState } from 'react';
import Editor from '@monaco-editor/react';
import { useParams } from 'next/navigation';
import { AppShell } from '../../app-shell';
import { api } from '../../api';
import { useLanguage } from '../../language';

type Lesson = {
  slug: string;
  title: string;
  summary: string;
  blocks: Array<{ type: string; title: string; body: string }>;
  quizzes: Array<{
    id: string;
    title: string;
    questions: Array<{
      id: string;
      prompt: string;
      options: Array<{ id: string; label: string; isCorrect: boolean }>;
    }>;
  }>;
  challenges: Array<{ slug: string; title: string; prompt: string; hints: Array<{ level: number; body: string }> }>;
};

const sampleLog = 'Jul 11 11:05:10 server sshd[2312]: Failed password for admin from 10.10.10.20 port 50122 ssh2';

export default function LessonPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [sessionId, setSessionId] = useState('');
  const [log, setLog] = useState(sampleLog);
  const [simulation, setSimulation] = useState<unknown>(null);
  const [flag, setFlag] = useState('');
  const [message, setMessage] = useState('');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [quizMessage, setQuizMessage] = useState('');
  const [flagAnswers, setFlagAnswers] = useState({ decoder: '', ruleId: '', srcip: '', user: '', dirtySignal: '' });
  const [flagQuestionMessage, setFlagQuestionMessage] = useState('');
  const [showHints, setShowHints] = useState(false);
  const challenge = useMemo(() => lesson?.challenges[0], [lesson]);
  const questions = useMemo(() => lesson?.quizzes.flatMap((quiz) => quiz.questions) ?? [], [lesson]);
  const { t } = useLanguage();

  useEffect(() => {
    void api<Lesson>(`/lessons/${slug}`).then(setLesson);
  }, [slug]);

  async function completeLesson() {
    const result = await api<{ xpAwarded: number }>(`/lessons/${slug}/complete`, { method: 'POST', body: '{}' });
    setMessage(`${t('lessonComplete')}. +${result.xpAwarded} XP`);
  }

  async function startChallenge() {
    if (!challenge) return;
    const result = await api<{ session: { id: string } }>(`/challenges/${challenge.slug}/start`, { method: 'POST', body: '{}' });
    setSessionId(result.session.id);
    setMessage(t('challengeStarted'));
  }

  async function runSimulator() {
    try {
      const result = await api<unknown>('/simulator/logtest', {
        method: 'POST',
        body: JSON.stringify({ log, sessionId })
      });
      setSimulation(result);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Simulator failed');
    }
  }

  async function submitFlag() {
    if (!challenge || !sessionId) return;
    const result = await api<{ success: boolean; message: string; xpAwarded?: number }>(`/challenges/${challenge.slug}/submit-flag`, {
      method: 'POST',
      body: JSON.stringify({ sessionId, flag })
    });
    setMessage(result.message);
  }

  function checkAnswers() {
    const passed = questions.length > 0 && questions.every((question) => {
      const selected = question.options.find((option) => option.id === answers[question.id]);
      return selected?.isCorrect === true;
    });
    setQuizMessage(passed ? t('quizPassed') : t('quizNeedsWork'));
  }

  async function checkFlagQuestions() {
    if (!challenge || !sessionId) {
      setFlagQuestionMessage(t('startChallengeFirst'));
      return;
    }
    try {
      const result = await api<{ flag: string }>(`/challenges/${challenge.slug}/reveal-flag`, {
        method: 'POST',
        body: JSON.stringify({ sessionId, ...flagAnswers })
      });
      setFlag(result.flag);
      setFlagQuestionMessage(t('flagQuestionsPassed'));
    } catch {
      setFlagQuestionMessage(t('flagQuestionsNeedWork'));
    }
  }

  return (
    <AppShell>
      <div className="grid gap-5">
        <header>
          <p className="text-sm text-accent">{t('lessonSystem')}</p>
          <h1 className="text-3xl font-bold text-white">{lesson?.title ?? t('lesson')}</h1>
          <p className="mt-2 text-slate-400">{lesson?.summary}</p>
        </header>
        <div className="grid gap-3 md:grid-cols-5">
          {lesson?.blocks.map((block) => (
            <article key={block.type} className="rounded-md border border-line bg-panel p-4">
              <p className="text-xs uppercase text-accent">{block.type}</p>
              <h2 className="mt-2 font-semibold text-white">{block.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-400">{block.body}</p>
            </article>
          ))}
        </div>
        <section className="rounded-md border border-line bg-panel p-5">
          <h2 className="text-xl font-semibold text-white">{challenge?.title ?? t('challenge')}</h2>
          <p className="mt-2 text-sm text-slate-400">{challenge?.prompt}</p>
          <div className="mt-4 rounded-md border border-line bg-background p-4">
            <h3 className="font-semibold text-white">{t('missionQuestions')}</h3>
            <div className="mt-4 grid gap-4">
              {questions.map((question, index) => {
                const selectedOption = question.options.find((option) => option.id === answers[question.id]);
                return (
                  <fieldset key={question.id} className="rounded-md border border-line bg-panel p-4">
                    <legend className="px-1 text-sm font-semibold text-white">
                      {index + 1}. {question.prompt}
                    </legend>
                    <div className="mt-3 grid gap-2">
                      {question.options.map((option) => {
                        const selected = answers[question.id] === option.id;
                        const checked = Boolean(quizMessage);
                        const stateClass = checked && selected
                          ? option.isCorrect
                            ? 'border-accent bg-accent/10 text-emerald-100'
                            : 'border-danger bg-danger/10 text-rose-100'
                          : selected
                            ? 'border-signal bg-signal/10 text-white'
                            : 'border-line text-slate-300 hover:border-slate-500';
                        return (
                          <button
                            key={option.id}
                            className={`rounded-md border px-3 py-2 text-left text-sm ${stateClass}`}
                            onClick={() => {
                              setAnswers((current) => ({ ...current, [question.id]: option.id }));
                              setQuizMessage('');
                            }}
                            type="button"
                          >
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                    {quizMessage && selectedOption ? (
                      <p className={`mt-3 text-sm ${selectedOption.isCorrect ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {selectedOption.isCorrect ? t('correct') : t('reviewAgain')}
                      </p>
                    ) : null}
                  </fieldset>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button className="rounded-md bg-accent px-4 py-2 font-semibold text-slate-950" onClick={checkAnswers} type="button">
                {t('checkAnswers')}
              </button>
              {quizMessage ? <p className="text-sm text-slate-300">{quizMessage}</p> : null}
            </div>
          </div>
          <details className="mt-4 rounded-md border border-line bg-background p-4" open={showHints} onToggle={(event) => setShowHints(event.currentTarget.open)}>
            <summary className="cursor-pointer font-semibold text-white">{t('revealHints')}</summary>
            <div className="mt-4 rounded-md border border-line bg-panel p-4">
              <h3 className="font-semibold text-white">{t('flagCaptureQuestions')}</h3>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="grid gap-2 text-sm text-slate-300">
                  {t('decoderQuestion')}
                  <input
                    className="rounded-md border border-line bg-background px-3 py-2 text-white"
                    onChange={(event) => setFlagAnswers((current) => ({ ...current, decoder: event.target.value }))}
                    placeholder="sshd"
                    value={flagAnswers.decoder}
                  />
                </label>
                <label className="grid gap-2 text-sm text-slate-300">
                  {t('ruleIdQuestion')}
                  <input
                    className="rounded-md border border-line bg-background px-3 py-2 text-white"
                    onChange={(event) => setFlagAnswers((current) => ({ ...current, ruleId: event.target.value }))}
                    placeholder="5710"
                    value={flagAnswers.ruleId}
                  />
                </label>
                <label className="grid gap-2 text-sm text-slate-300">
                  {t('srcIpQuestion')}
                  <input
                    className="rounded-md border border-line bg-background px-3 py-2 text-white"
                    onChange={(event) => setFlagAnswers((current) => ({ ...current, srcip: event.target.value }))}
                    placeholder="10.10.10.20"
                    value={flagAnswers.srcip}
                  />
                </label>
                <label className="grid gap-2 text-sm text-slate-300">
                  {t('userQuestion')}
                  <input
                    className="rounded-md border border-line bg-background px-3 py-2 text-white"
                    onChange={(event) => setFlagAnswers((current) => ({ ...current, user: event.target.value }))}
                    placeholder="admin"
                    value={flagAnswers.user}
                  />
                </label>
                <label className="grid gap-2 text-sm text-slate-300 md:col-span-2">
                  {t('dirtySignalQuestion')}
                  <input
                    className="rounded-md border border-line bg-background px-3 py-2 text-white"
                    onChange={(event) => setFlagAnswers((current) => ({ ...current, dirtySignal: event.target.value }))}
                    placeholder="Failed password"
                    value={flagAnswers.dirtySignal}
                  />
                </label>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <button className="rounded-md bg-accent px-4 py-2 font-semibold text-slate-950" onClick={checkFlagQuestions} type="button">
                  {t('checkFlagQuestions')}
                </button>
                {flagQuestionMessage ? <p className="text-sm text-slate-300">{flagQuestionMessage}</p> : null}
              </div>
            </div>
            <h3 className="font-semibold text-white">{t('howToFindFlag')}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{t('flagPathGuide')}</p>
            {challenge?.hints.length ? (
              <div className="mt-4 grid gap-2 md:grid-cols-2">
                {challenge.hints.map((hint) => (
                  <div key={hint.level} className="rounded-md border border-line bg-panel p-3 text-sm">
                    <p className="font-semibold text-accent">{t('hint')} {hint.level}</p>
                    <p className="mt-1 leading-6 text-slate-300">{hint.body}</p>
                  </div>
                ))}
              </div>
            ) : null}
          </details>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="rounded-md bg-accent px-4 py-2 font-semibold text-slate-950" onClick={completeLesson}>{t('completeLesson')}</button>
            <button className="rounded-md border border-line px-4 py-2" onClick={startChallenge}>{t('startChallenge')}</button>
          </div>
          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <div className="rounded-md border border-line">
              <Editor height="260px" defaultLanguage="text" value={log} onChange={(value) => setLog(value ?? '')} theme="vs-dark" />
            </div>
            <pre className="terminal min-h-[260px] overflow-auto rounded-md p-4 text-xs">{JSON.stringify(simulation, null, 2)}</pre>
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button className="rounded-md border border-line px-4 py-2" onClick={runSimulator}>{t('runLogtest')}</button>
            <input className="min-w-80 rounded-md border border-line bg-background px-3 py-2" value={flag} onChange={(event) => setFlag(event.target.value)} placeholder="FLAG{...}" />
            <button className="rounded-md bg-signal px-4 py-2 font-semibold text-slate-950" onClick={submitFlag}>{t('submitFlag')}</button>
          </div>
          {message ? <p className="mt-4 rounded-md border border-line bg-background p-3 text-sm">{message}</p> : null}
        </section>
      </div>
    </AppShell>
  );
}
