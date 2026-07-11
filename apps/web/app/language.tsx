'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';

type Language = 'vi' | 'en';
type TranslationKey =
  | 'dashboard'
  | 'paths'
  | 'daily'
  | 'leaderboard'
  | 'badges'
  | 'instructor'
  | 'admin'
  | 'studentDashboard'
  | 'welcomeBack'
  | 'rank'
  | 'streak'
  | 'freeze'
  | 'days'
  | 'continueLearning'
  | 'startSevenDay'
  | 'openPath'
  | 'recentWins'
  | 'accepted'
  | 'failed'
  | 'learningPaths'
  | 'learningPath'
  | 'available'
  | 'completed'
  | 'missionNode'
  | 'lessonSystem'
  | 'lesson'
  | 'challenge'
  | 'completeLesson'
  | 'startChallenge'
  | 'runLogtest'
  | 'submitFlag'
  | 'lessonComplete'
  | 'challengeStarted'
  | 'cannotLoadPath'
  | 'hints'
  | 'hint'
  | 'howToFindFlag'
  | 'flagPathGuide'
  | 'missionQuestions'
  | 'chooseAnswer'
  | 'checkAnswers'
  | 'correct'
  | 'reviewAgain'
  | 'quizPassed'
  | 'quizNeedsWork'
  | 'revealHints'
  | 'flagCaptureQuestions'
  | 'decoderQuestion'
  | 'ruleIdQuestion'
  | 'srcIpQuestion'
  | 'userQuestion'
  | 'dirtySignalQuestion'
  | 'finalFlagQuestion'
  | 'checkFlagQuestions'
  | 'flagQuestionsPassed'
  | 'flagQuestionsNeedWork'
  | 'startChallengeFirst';

const translations: Record<Language, Record<TranslationKey, string>> = {
  en: {
    dashboard: 'Dashboard',
    paths: 'Paths',
    daily: 'Daily',
    leaderboard: 'Leaderboard',
    badges: 'Badges',
    instructor: 'Instructor',
    admin: 'Admin',
    studentDashboard: 'Student dashboard',
    welcomeBack: 'Welcome back',
    rank: 'Rank',
    streak: 'Streak',
    freeze: 'Freeze',
    days: 'days',
    continueLearning: 'Continue learning',
    startSevenDay: 'Start with the 7-day path vertical slice.',
    openPath: 'Open path',
    recentWins: 'Recent wins',
    accepted: 'Accepted',
    failed: 'Failed',
    learningPaths: 'Learning paths',
    learningPath: 'Learning path',
    available: 'Available',
    completed: 'Completed',
    missionNode: 'Mission node',
    lessonSystem: 'Lesson system',
    lesson: 'Lesson',
    challenge: 'Challenge',
    completeLesson: 'Complete lesson',
    startChallenge: 'Start challenge',
    runLogtest: 'Run wazuh-logtest',
    submitFlag: 'Submit FLAG',
    lessonComplete: 'Lesson complete',
    challengeStarted: 'Challenge session started. Run the simulator before submitting FLAG.',
    cannotLoadPath: 'Cannot load learning path',
    hints: 'Hints',
    hint: 'Hint',
    howToFindFlag: 'How to find the FLAG',
    flagPathGuide: 'Run wazuh-logtest, identify the dirty log and IOC evidence, then confirm the answers to reveal the FLAG.',
    missionQuestions: 'Mission questions',
    chooseAnswer: 'Choose an answer',
    checkAnswers: 'Check answers',
    correct: 'Correct',
    reviewAgain: 'Review again',
    quizPassed: 'Good. Now run the simulator and submit the FLAG.',
    quizNeedsWork: 'Some answers are not correct yet. Review the evidence and try again.',
    revealHints: 'Reveal hints',
    flagCaptureQuestions: 'FLAG capture questions',
    decoderQuestion: 'Which decoder matched in phase 2?',
    ruleIdQuestion: 'Which rule ID matched in phase 3?',
    srcIpQuestion: 'Which source IP was extracted?',
    userQuestion: 'Which account appears in the dirty log?',
    dirtySignalQuestion: 'What suspicious log signal proves this is dirty?',
    finalFlagQuestion: 'What FLAG should you submit?',
    checkFlagQuestions: 'Confirm evidence',
    flagQuestionsPassed: 'Correct. The FLAG has been revealed from your verified evidence.',
    flagQuestionsNeedWork: 'Not yet. Read the simulator phases and dirty log evidence again.',
    startChallengeFirst: 'Start the challenge before revealing the FLAG.'
  },
  vi: {
    dashboard: 'Bảng điều khiển',
    paths: 'Lộ trình',
    daily: 'Nhiệm vụ ngày',
    leaderboard: 'Xếp hạng',
    badges: 'Huy hiệu',
    instructor: 'Giảng viên',
    admin: 'Quản trị',
    studentDashboard: 'Bảng học viên',
    welcomeBack: 'Chào mừng trở lại',
    rank: 'Hạng',
    streak: 'Chuỗi ngày',
    freeze: 'Đóng băng',
    days: 'ngày',
    continueLearning: 'Tiếp tục học',
    startSevenDay: 'Bắt đầu với lộ trình 7 ngày.',
    openPath: 'Mở lộ trình',
    recentWins: 'Kết quả gần đây',
    accepted: 'Đã nhận',
    failed: 'Chưa đúng',
    learningPaths: 'Lộ trình học',
    learningPath: 'Lộ trình học',
    available: 'Có thể học',
    completed: 'Hoàn thành',
    missionNode: 'Nhiệm vụ',
    lessonSystem: 'Hệ thống bài học',
    lesson: 'Bài học',
    challenge: 'Thử thách',
    completeLesson: 'Hoàn thành bài',
    startChallenge: 'Bắt đầu thử thách',
    runLogtest: 'Chạy wazuh-logtest',
    submitFlag: 'Nộp FLAG',
    lessonComplete: 'Đã hoàn thành bài',
    challengeStarted: 'Đã tạo phiên thử thách. Hãy chạy simulator trước khi nộp FLAG.',
    cannotLoadPath: 'Không tải được lộ trình học',
    hints: 'Gợi ý',
    hint: 'Gợi ý',
    howToFindFlag: 'Cách tìm FLAG',
    flagPathGuide: 'Chạy wazuh-logtest, xác định log bẩn và IOC, rồi xác nhận bằng câu trả lời để hiện FLAG.',
    missionQuestions: 'Câu hỏi nhiệm vụ',
    chooseAnswer: 'Chọn đáp án',
    checkAnswers: 'Kiểm tra đáp án',
    correct: 'Đúng',
    reviewAgain: 'Xem lại',
    quizPassed: 'Tốt. Bây giờ hãy chạy simulator và nộp FLAG.',
    quizNeedsWork: 'Một vài đáp án chưa đúng. Hãy xem lại bằng chứng và thử lại.',
    revealHints: 'Mở gợi ý',
    flagCaptureQuestions: 'Câu hỏi bắt FLAG',
    decoderQuestion: 'Decoder nào match ở phase 2?',
    ruleIdQuestion: 'Rule ID nào match ở phase 3?',
    srcIpQuestion: 'Source IP nào được extract?',
    userQuestion: 'Tài khoản nào xuất hiện trong log bẩn?',
    dirtySignalQuestion: 'Dấu hiệu log bẩn nào chứng minh sự kiện này đáng nghi?',
    finalFlagQuestion: 'FLAG cần nộp là gì?',
    checkFlagQuestions: 'Xác nhận bằng chứng',
    flagQuestionsPassed: 'Đúng. FLAG đã tự hiện từ bằng chứng bạn xác minh.',
    flagQuestionsNeedWork: 'Chưa đúng. Hãy đọc lại simulator và bằng chứng log bẩn.',
    startChallengeFirst: 'Hãy bắt đầu thử thách trước khi reveal FLAG.'
  }
};

type LanguageContextValue = {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('vi');

  useEffect(() => {
    const stored = window.localStorage.getItem('wazuquest.language');
    if (stored === 'vi' || stored === 'en') setLanguageState(stored);
  }, []);

  const value = useMemo<LanguageContextValue>(() => {
    function setLanguage(next: Language) {
      setLanguageState(next);
      window.localStorage.setItem('wazuquest.language', next);
      document.documentElement.lang = next;
    }
    return {
      language,
      setLanguage,
      t: (key) => translations[language][key]
    };
  }, [language]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  return (
    <div className="grid grid-cols-2 rounded-md border border-line bg-background p-1 text-xs font-semibold">
      <button
        className={`rounded px-2 py-1 ${language === 'vi' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-white'}`}
        onClick={() => setLanguage('vi')}
        type="button"
      >
        VI
      </button>
      <button
        className={`rounded px-2 py-1 ${language === 'en' ? 'bg-accent text-slate-950' : 'text-slate-400 hover:text-white'}`}
        onClick={() => setLanguage('en')}
        type="button"
      >
        EN
      </button>
    </div>
  );
}
