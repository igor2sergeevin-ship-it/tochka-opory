import { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { BookingRecord, GradeLevel, UserProfile } from '../types';

const STORAGE_KEY = 'tochka_bookings_v2';

function loadLocalBookings(): BookingRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Array<Partial<BookingRecord>>;
    if (!Array.isArray(parsed)) return [];
    return parsed.map((b, idx) => ({
      id: String(b.id || `local-${idx}`),
      tutorName: b.tutorName || 'Любой свободный учитель',
      subject: b.subject || 'Предмет уточняется',
      grade: (b.grade as GradeLevel) || '9 класс',
      slot: b.slot || '',
      topic: b.topic || '',
      contact: b.contact || '',
      status: (b.status as BookingRecord['status']) || 'new',
      createdAt: b.createdAt || new Date().toISOString(),
      isCloud: false,
    }));
  } catch {
    return [];
  }
}

export function useBookings(user: UserProfile | null) {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (supabase && user) {
      setLoading(true);
      const { data, error } = await supabase
        .from('bookings')
        .select('id, tutor_name, subject, grade, slot, topic, contact, status, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data) {
        setBookings(
          data.map((row) => ({
            id: row.id as string,
            tutorName: row.tutor_name as string,
            subject: row.subject as string,
            grade: row.grade as GradeLevel,
            slot: (row.slot as string) || '',
            topic: (row.topic as string) || '',
            contact: row.contact as string,
            status: row.status as BookingRecord['status'],
            createdAt: row.created_at as string,
            isCloud: true,
          })),
        );
      }
      setLoading(false);
    } else {
      setBookings(loadLocalBookings());
    }
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createBooking = async (input: {
    tutorName: string;
    subject: string;
    grade: GradeLevel;
    slot: string;
    topic: string;
    contact: string;
  }): Promise<{ savedInCloud: boolean; error: string | null }> => {
    if (supabase && user) {
      const { error } = await supabase.from('bookings').insert({
        user_id: user.id,
        tutor_name: input.tutorName || 'Любой свободный учитель',
        subject: input.subject.trim(),
        grade: input.grade,
        slot: input.slot.trim() || null,
        topic: input.topic.trim() || null,
        contact: input.contact.trim(),
        status: 'new',
      });
      if (!error) {
        await refresh();
        return { savedInCloud: true, error: null };
      }
      return { savedInCloud: false, error: error.message };
    }

    const next: BookingRecord = {
      id: `local-${Date.now()}`,
      tutorName: input.tutorName || 'Любой свободный учитель',
      subject: input.subject.trim(),
      grade: input.grade,
      slot: input.slot.trim(),
      topic: input.topic.trim(),
      contact: input.contact.trim(),
      status: 'new',
      createdAt: new Date().toISOString(),
      isCloud: false,
    };

    const current = loadLocalBookings();
    const merged = [next, ...current].slice(0, 20);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    } catch {
      // Ignore storage quota errors
    }
    setBookings(merged);
    return { savedInCloud: false, error: null };
  };

  const deleteBooking = async (record: BookingRecord) => {
    if (record.isCloud && supabase && user) {
      await supabase.from('bookings').delete().eq('id', record.id).eq('user_id', user.id);
      setBookings((prev) => prev.filter((b) => b.id !== record.id));
    } else {
      const updated = loadLocalBookings().filter((b) => b.id !== record.id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage errors
      }
      setBookings(updated);
    }
  };

  return { bookings, loading, createBooking, deleteBooking, refresh };
}
