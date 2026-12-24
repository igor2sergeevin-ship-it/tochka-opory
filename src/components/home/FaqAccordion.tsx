import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/content';

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="block-section">
      <div className="block-head">
        <div>
          <h2>Частые вопросы</h2>
          <p className="block-sub">Короткие ответы для учеников и родителей о формате, оплате и расписании.</p>
        </div>
      </div>

      <div className="faq-list">
        {FAQ_ITEMS.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={item.question} className={`faq-item ${isOpen ? 'open' : ''}`}>
              <button
                type="button"
                className="faq-trigger"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
              >
                <span>{item.question}</span>
                <ChevronDown size={18} className="faq-chevron" />
              </button>
              <div className="faq-body">
                <div className="faq-body-inner">
                  <div className="faq-answer">{item.answer}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
