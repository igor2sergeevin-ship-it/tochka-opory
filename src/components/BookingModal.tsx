import { useEffect, useState, type FormEvent } from 'react';
import { Check, Cloud, HardDrive, X } from 'lucide-react';
import type { BookingPrefill, GradeLevel, UserProfile } from '../types';

interface BookingModalProps {
  open: boolean;
  prefill: BookingPrefill | null;
  user: UserProfile | null;
  onClose: () => void;
  onSubmitBooking: (input: {
    tutorName: string;
    subject: string;
    grade: GradeLevel;
    slot: string;
    topic: string;
    contact: string;
  }) => Promise<{ savedInCloud: boolean; error: string | null }>;
}

export function BookingModal({
  open,
  prefill,
  user,
  onClose,
  onSubmitBooking,
}: BookingModalProps) {
  const [grade, setGrade] = useState<GradeLevel>('9 класс');
  const [subject, setSubject] = useState('');
  const [slot, setSlot] = useState('');
  const [topic, setTopic] = useState('');
  const [contact, setContact] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedInCloud, setSavedInCloud] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    setGrade(prefill?.grade || user?.grade || '9 класс');
    setSubject(prefill?.subject || '');
    setSlot(prefill?.slot || '');
    setTopic(prefill?.topic || '');
    setContact(user?.email || '');
    setError(null);
    setSubmitted(false);
  }, [open, prefill, user]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await onSubmitBooking({
      tutorName: prefill?.tutorName || 'Любой свободный учитель',
      subject,
      grade,
      slot,
      topic,
      contact,
    });
    setBusy(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setSavedInCloud(res.savedInCloud);
    setSubmitted(true);
  };

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Запись на занятие"
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div>
            <h3>Запись на занятие</h3>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 3 }}>
              {prefill?.tutorName
                ? `Преподаватель: ${prefill.tutorName}`
                : 'Заявка ни к чему не обязывает — оплата после согласования времени.'}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Закрыть окно">
            <X size={18} />
          </button>
        </div>

        {submitted ? (
          <div className="success-box">
            <div className="success-icon">
              <Check size={24} />
            </div>
            <h4 style={{ marginBottom: 8 }}>Заявка сохранена!</h4>
            <div className="local-badge" style={{ marginBottom: 14 }}>
              {savedInCloud ? <Cloud size={12} /> : <HardDrive size={12} />}
              {savedInCloud
                ? 'Сохранено в вашем аккаунте (Supabase)'
                : 'Сохранено локально на этом устройстве'}
            </div>
            <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 20 }}>
              Мы зафиксировали запрос: <strong>{subject || 'Уточнить предмет'}</strong>
              {slot ? ` · ${slot}` : ''} ({grade}). Преподаватель напишет для подтверждения времени.
            </p>
            <button type="button" className="btn btn-primary" onClick={onClose}>
              Готово
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{ fontSize: 13, color: 'var(--danger)', marginBottom: 12 }}>{error}</div>
            )}
            <div className="modal-row-2">
              <div className="form-group">
                <label className="field-label" htmlFor="book-grade">Класс</label>
                <select
                  id="book-grade"
                  className="select"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value as GradeLevel)}
                >
                  <option value="9 класс">9 класс</option>
                  <option value="10 класс">10 класс</option>
                  <option value="11 класс">11 класс</option>
                </select>
              </div>
              <div className="form-group">
                <label className="field-label" htmlFor="book-slot">Удобное время</label>
                <input
                  id="book-slot"
                  type="text"
                  className="input mono"
                  value={slot}
                  onChange={(e) => setSlot(e.target.value)}
                  placeholder="Вт 17:00"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="field-label" htmlFor="book-subject">Предмет</label>
              <input
                id="book-subject"
                type="text"
                className="input"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Например: Математика"
              />
            </div>

            <div className="form-group">
              <label className="field-label" htmlFor="book-topic">Тема или цель занятия</label>
              <textarea
                id="book-topic"
                className="textarea"
                rows={3}
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Например: подготовка к СОР по квадратным уравнениям или разбор ДЗ"
              />
            </div>

            <div className="form-group">
              <label className="field-label" htmlFor="book-contact">WhatsApp, Telegram или Email</label>
              <input
                id="book-contact"
                type="text"
                className="input"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="+7 7XX XXX XX XX или @username"
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={busy}
            >
              {busy ? 'Сохранение...' : 'Отправить заявку'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
