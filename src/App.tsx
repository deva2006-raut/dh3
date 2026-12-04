import React, { Suspense, lazy } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LanguageProvider, useLanguage } from './hooks/useLanguage';
import { VisitorAuthProvider } from './hooks/useVisitorAuth';
import { StoryExperiencePage } from './pages/StoryExperiencePage';

const AdminPage = lazy(() =>
  import('./admin/AdminPage').then((m) => ({ default: m.AdminPage })),
);
const NotFoundPage = lazy(() =>
  import('./components/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

const RouteFallback: React.FC = () => {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream text-sm text-soft-text">
      {t.common.loading}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <VisitorAuthProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
                <Route path="/" element={<StoryExperiencePage />} />
                <Route path="/admin" element={<AdminPage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </Suspense>
          </BrowserRouter>
        </VisitorAuthProvider>
      </LanguageProvider>
    </MotionConfig>
  );
};

export default App;
