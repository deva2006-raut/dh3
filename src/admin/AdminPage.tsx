import React, { useCallback, useEffect, useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { checkIsAdminUser } from '../services/adminApi';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { AdminDashboard } from './AdminDashboard';
import { AdminLogin } from './AdminLogin';

export const AdminPage: React.FC = () => {
  const { t } = useLanguage();
  const [checking, setChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);

  const verifySession = useCallback(async () => {
    setChecking(true);
    const result = await checkIsAdminUser();
    setIsAdmin(result.isAdmin);
    setUnauthorized(result.hasSession && !result.isAdmin);
    setChecking(false);
  }, []);

  useEffect(() => {
    void verifySession();

    if (!isSupabaseConfigured || !supabase) return;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      void verifySession();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [verifySession]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream text-sm text-soft-text">
        {t.common.loading}
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <AdminLogin
        onSuccess={() => void verifySession()}
        unauthorizedWarning={unauthorized}
      />
    );
  }

  return <AdminDashboard onSignedOut={() => void verifySession()} />;
};
