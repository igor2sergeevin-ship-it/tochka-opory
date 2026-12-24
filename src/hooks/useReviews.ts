import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_REVIEWS } from '../data/reviews';
import { supabase } from '../lib/supabase';
import type { GradeLevel, ReviewItem, SubjectName, UserProfile } from '../types';

const STORAGE_KEY = 'tochka_reviews_v2';

function formatRuDate(isoOrDate: string | Date): string {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
      .format(typeof isoOrDate === 'string' ? new Date(isoOrDate) : isoOrDate)
      .replace(' г.', '');
  } catch {
    return 'Сегодня';
  }
}

function loadLocalReviews(): ReviewItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_REVIEWS;
    const parsed = JSON.parse(saved) as ReviewItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_REVIEWS;
  } catch {
    return DEFAULT_REVIEWS;
  }
}

export function useReviews(user: UserProfile | null) {
  const [reviews, setReviews] = useState<ReviewItem[]>(loadLocalReviews);
  const [loading, setLoading] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!supabase) {
      setReviews(loadLocalReviews());
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('reviews')
      .select('id, user_id, author_name, grade, subject, tutor_name, rating, text, created_at')
      .order('created_at', { ascending: false })
      .limit(100);

    if (!error && data) {
      const cloudItems: ReviewItem[] = data.map((row) => ({
        id: row.id as string,
        userId: row.user_id as string,
        name: row.author_name as string,
        grade: row.grade as GradeLevel,
        subject: row.subject as SubjectName,
        tutorName: (row.tutor_name as string) || undefined,
        rating: Number(row.rating),
        text: row.text as string,
        date: formatRuDate(row.created_at as string),
        isCloud: true,
      }));
      // Keep default showcase reviews below real ones so the page is never empty on launch
      setReviews(cloudItems.length > 0 ? [...cloudItems, ...DEFAULT_REVIEWS] : DEFAULT_REVIEWS);
    } else {
      setReviews(loadLocalReviews());
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  useEffect(() => {
    if (supabase) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [reviews]);

  const addReview = async (input: {
    name: string;
    grade: GradeLevel;
    subject: SubjectName;
    rating: number;
    text: string;
  }): Promise<{ savedInCloud: boolean; error: string | null }> => {
    if (supabase) {
      if (!user) {
        return {
          savedInCloud: false,
          error: 'Чтобы опубликовать отзыв в общей базе, сначала войдите в аккаунт ученика.',
        };
      }

      const { error } = await supabase.from('reviews').insert({
        user_id: user.id,
        author_name: input.name.trim() || user.fullName,
        grade: input.grade,
        subject: input.subject,
        rating: input.rating,
        text: input.text.trim(),
      });

      if (error) {
        return { savedInCloud: false, error: error.message };
      }

      await fetchReviews();
      return { savedInCloud: true, error: null };
    }

    const item: ReviewItem = {
      id: `local-${Date.now()}`,
      name: input.name.trim(),
      grade: input.grade,
      subject: input.subject,
      rating: input.rating,
      text: input.text.trim(),
      date: formatRuDate(new Date()),
      isLocal: true,
    };

    setReviews((prev) => [item, ...prev]);
    return { savedInCloud: false, error: null };
  };

  const removeReview = async (review: ReviewItem) => {
    if (review.isCloud && supabase && user && review.userId === user.id) {
      await supabase.from('reviews').delete().eq('id', review.id).eq('user_id', user.id);
      setReviews((prev) => prev.filter((r) => r.id !== review.id));
    } else if (review.isLocal) {
      setReviews((prev) => prev.filter((r) => !(r.id === review.id && r.isLocal)));
    }
  };

  return { reviews, loading, addReview, removeReview };
}
