import { useCallback, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { GradeLevel, UserProfile } from '../types';

export function useAuth() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured);

  const loadProfile = useCallback(async (userId: string, email: string, fallbackMeta?: Record<string, unknown>) => {
    if (!supabase) return;
    const { data } = await supabase
      .from('profiles')
      .select('full_name, grade')
      .eq('id', userId)
      .maybeSingle();

    const metaName = typeof fallbackMeta?.full_name === 'string' ? fallbackMeta.full_name : '';
    const metaGrade = fallbackMeta?.grade;
    const grade: GradeLevel =
      data?.grade === '10 класс' || data?.grade === '11 класс'
        ? data.grade
        : metaGrade === '10 класс' || metaGrade === '11 класс'
          ? metaGrade
          : '9 класс';

    setUser({
      id: userId,
      email,
      fullName: data?.full_name || metaName || email.split('@')[0] || 'Ученик',
      grade,
    });
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return;
    }

    let active = true;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!active) return;
      if (session?.user) {
        await loadProfile(session.user.id, session.user.email || '', session.user.user_metadata);
      } else {
        setUser(null);
      }
      if (active) setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      if (session?.user) {
        await loadProfile(session.user.id, session.user.email || '', session.user.user_metadata);
      } else {
        setUser(null);
      }
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn = async (email: string, password: string): Promise<{ error: string | null }> => {
    if (!supabase) {
      return { error: 'База данных ещё не подключена. Добавьте ключи Supabase при деплое.' };
    }
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) {
      if (error.message.includes('Invalid login')) {
        return { error: 'Неверный email или пароль.' };
      }
      if (error.message.includes('Email not confirmed')) {
        return { error: 'Подтвердите email по ссылке из письма перед входом.' };
      }
      return { error: error.message };
    }
    return { error: null };
  };

  const signUp = async (input: {
    email: string;
    password: string;
    fullName: string;
    grade: GradeLevel;
  }): Promise<{ error: string | null; needsConfirm?: boolean }> => {
    if (!supabase) {
      return { error: 'База данных ещё не подключена. Добавьте ключи Supabase при деплое.' };
    }
    const { data, error } = await supabase.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        data: {
          full_name: input.fullName.trim(),
          grade: input.grade,
        },
      },
    });
    if (error) {
      if (error.message.includes('already registered')) {
        return { error: 'Аккаунт с таким email уже существует.' };
      }
      return { error: error.message };
    }
    const needsConfirm = !data.session;
    return { error: null, needsConfirm };
  };

  const updateProfile = async (input: {
    fullName: string;
    grade: GradeLevel;
  }): Promise<{ error: string | null }> => {
    if (!supabase || !user) return { error: 'Сначала войдите в аккаунт.' };
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: input.fullName.trim(), grade: input.grade })
      .eq('id', user.id);

    if (error) return { error: error.message };
    setUser((prev) =>
      prev ? { ...prev, fullName: input.fullName.trim(), grade: input.grade } : null,
    );
    return { error: null };
  };

  const signOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  return {
    user,
    loading,
    isConfigured: isSupabaseConfigured,
    signIn,
    signUp,
    updateProfile,
    signOut,
  };
}
