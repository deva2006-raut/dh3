import React, { useState } from 'react';
import { FloatingMusicBar } from '../components/FloatingMusicBar';
import { TopNav } from '../components/TopNav';
import { VisitorGate } from '../components/VisitorGate';
import { useLanguage } from '../hooks/useLanguage';
import { MusicPlayerProvider } from '../hooks/useMusicPlayer';
import { useVisitorAuth } from '../hooks/useVisitorAuth';
import { CountdownSection } from '../sections/Countdown/CountdownSection';
import { CoupleQuizSection } from '../sections/CoupleQuiz/CoupleQuizSection';
import { FinalWordsSection } from '../sections/FinalWords/FinalWordsSection';
import { FlowerSection } from '../sections/Flower/FlowerSection';
import { ForgivenessSection } from '../sections/Forgiveness/ForgivenessSection';
import { FutureDreamsSection } from '../sections/FutureDreams/FutureDreamsSection';
import { LoveLetterSection } from '../sections/LoveLetter/LoveLetterSection';
import { MemoriesSection } from '../sections/Memories/MemoriesSection';
import { OpenWhenLettersSection } from '../sections/OpenWhenLetters/OpenWhenLettersSection';
import { OurSongSection } from '../sections/OurSong/OurSongSection';
import { PromisesSection } from '../sections/Promises/PromisesSection';
import { ReflectionSection } from '../sections/Reflection/ReflectionSection';
import { SpecialPhotoSection } from '../sections/SpecialPhoto/SpecialPhotoSection';
import { SurpriseSection } from '../sections/Surprise/SurpriseSection';
import { WelcomeSection } from '../sections/Welcome/WelcomeSection';
import type { QuizAnswersPayload } from '../types';

export const StoryExperiencePage: React.FC = () => {
  const { t } = useLanguage();
  const { isUnlocked, isCheckingSession, unlockedByUserAction } = useVisitorAuth();

  const [quizAnswers, setQuizAnswers] = useState<QuizAnswersPayload>({});
  const [includeQuizInSubmission, setIncludeQuizInSubmission] = useState(false);

  if (isCheckingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dreamy-gradient text-sm text-soft-text">
        {t.common.loading}
      </div>
    );
  }

  return (
    <MusicPlayerProvider
      enabled={isUnlocked}
      autoStartOnUnlock={unlockedByUserAction}
    >
      {!isUnlocked ? (
        <VisitorGate />
      ) : (
        <div className="min-h-screen bg-cream">
          <TopNav />
          <main>
            <WelcomeSection />
            <SpecialPhotoSection />
            <OurSongSection />
            <LoveLetterSection />
            <MemoriesSection />
            <ReflectionSection />
            <FlowerSection />
            <OpenWhenLettersSection />
            <SurpriseSection />
            <PromisesSection />
            <CoupleQuizSection
              quizAnswers={quizAnswers}
              onChangeQuizAnswers={setQuizAnswers}
              includeQuizInSubmission={includeQuizInSubmission}
              onToggleIncludeQuiz={setIncludeQuizInSubmission}
            />
            <FutureDreamsSection />
            <CountdownSection />
            <ForgivenessSection
              quizAnswers={quizAnswers}
              includeQuizInSubmission={includeQuizInSubmission}
              onToggleIncludeQuiz={setIncludeQuizInSubmission}
            />
            <FinalWordsSection />
          </main>
          <FloatingMusicBar />
        </div>
      )}
    </MusicPlayerProvider>
  );
};
