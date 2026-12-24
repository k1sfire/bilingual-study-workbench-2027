import { useMemo, useCallback } from 'react';
import { generateId } from '../utils/storage';
import { CARD_LEVEL_MAP } from '../data/initialFlashcards';

const DAY_MS = 86400000;

export function getCardLevel(card) {
  if (!card) return null;
  return card.level || CARD_LEVEL_MAP[card.id] || null;
}

/**
 * Compute next SM-2 scheduling state for a card given rating:
 * 'again' | 'hard' | 'good' | 'easy'
 */
export function calculateSM2(card, rating, now = Date.now()) {
  let interval = Number(card.interval) || 0;
  let repetitions = Number(card.repetitions) || 0;
  let easeFactor = Number(card.easeFactor) || 2.5;
  let lapses = Number(card.lapses) || 0;
  let isLeech = Boolean(card.isLeech);
  let showExtraUsage = Boolean(card.showExtraUsage);
  let nextReviewAt = now;

  if (rating === 'again') {
    // Relearn: unlock more example sentences & reappear after a few cards in this session
    repetitions = 0;
    interval = 0;
    lapses += 1;
    showExtraUsage = true;
    if (lapses >= 3) {
      isLeech = true;
    }
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
    nextReviewAt = now;
  } else if (rating === 'hard') {
    if (repetitions === 0) {
      interval = 1;
    } else {
      interval = Math.max(1, Math.round(interval * 1.2));
    }
    repetitions += 1;
    showExtraUsage = false;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.15).toFixed(2)));
    nextReviewAt = now + interval * DAY_MS;
  } else if (rating === 'good') {
    // Option 2: 1 天后复习 (starts at 1 day, then grows via SM-2)
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 3;
    } else {
      interval = Math.max(2, Math.round(interval * easeFactor));
    }
    repetitions += 1;
    showExtraUsage = false;
    nextReviewAt = now + interval * DAY_MS;
  } else if (rating === 'easy') {
    // Option 3: 4 天后复习 (starts at 4 days, then grows faster via SM-2)
    if (repetitions === 0) {
      interval = 4;
    } else {
      interval = Math.max(4, Math.round(interval * easeFactor * 1.3));
    }
    repetitions += 1;
    showExtraUsage = false;
    easeFactor = Number((easeFactor + 0.15).toFixed(2));
    nextReviewAt = now + interval * DAY_MS;
  }

  return {
    ...card,
    interval,
    repetitions,
    easeFactor,
    lapses,
    isLeech,
    showExtraUsage,
    nextReviewAt,
    updatedAt: now,
  };
}

export function previewRatingInterval(card, rating) {
  if (rating === 'again') return '数词后重现';
  const simulated = calculateSM2(card, rating, Date.now());
  return `${simulated.interval} 天后复习`;
}

/**
 * Detect common encoding corruption / replacement characters (U+FFFD, stray control chars, UTF-8 mojibake).
 */
export function hasMojibakeText(text = '') {
  const s = String(text || '');
  if (!s) return false;
  if (s.includes('\uFFFD')) return true;
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/.test(s)) return true;
  // Classic UTF-8-as-Latin1 mojibake sequences
  if (/(Ã[\x80-\xBF]|ã[\x81-\x83]|å[\x80-\xBF]|æ[\x80-\xBF])/.test(s)) return true;
  return false;
}

/**
 * Parse batch-pasted text (Tab or Comma separated: front, reading, back, example)
 */
export function parseBatchCards(rawText, lang = 'jp') {
  const cleaned = String(rawText || '').replace(/^\uFEFF/, '');
  const lines = cleaned
    .split(/\r?\n/)
    .map((l) => l.replace(/\uFEFF/g, '').trim())
    .filter((l) => l && !l.startsWith('#'));

  const parsed = [];
  lines.forEach((line) => {
    const delimiter = line.includes('\t') ? '\t' : ',';
    const cols = line.split(delimiter).map((c) => c.trim().normalize('NFC'));
    if (cols.length < 2) return;
    const front = cols[0];
    if (!front) return;
    // Support 2-col (front, back), 3-col (front, reading, back), 4+ col (front, reading, back, example, exampleZh)
    let reading = '';
    let back = '';
    let example = '';
    let exampleZh = '';

    if (cols.length === 2) {
      back = cols[1];
    } else if (cols.length === 3) {
      reading = cols[1];
      back = cols[2];
    } else {
      reading = cols[1];
      back = cols[2];
      example = cols[3] || '';
      exampleZh = cols[4] || '';
    }

    parsed.push({
      front,
      reading,
      back,
      example,
      exampleZh,
      lang,
    });
  });

  return parsed;
}

export function useSRS(
  flashcards,
  setFlashcards,
  addToast,
  levelSettings = null,
  deleteFlashcard = null
) {
  const matchesSelectedLevels = useCallback(
    (card) => {
      if (!levelSettings) return true;
      const lvl = getCardLevel(card);
      // Custom cards without an explicit level are always shown
      if (!lvl) return true;
      if (card.lang === 'jp') {
        const allowed = levelSettings.jpLevels;
        return !Array.isArray(allowed) || allowed.length === 0 || allowed.includes(lvl);
      }
      if (card.lang === 'fr') {
        const allowed = levelSettings.frLevels;
        return !Array.isArray(allowed) || allowed.length === 0 || allowed.includes(lvl);
      }
      return true;
    },
    [levelSettings]
  );

  const stats = useMemo(() => {
    const now = Date.now();
    let dueCount = 0;
    let newCount = 0;
    let leechCount = 0;
    let reportedCount = 0;
    let jpCount = 0;
    let frCount = 0;

    flashcards.forEach((c) => {
      if (c.lang === 'jp') jpCount += 1;
      if (c.lang === 'fr') frCount += 1;
      if (c.reported) {
        reportedCount += 1;
        return; // Reported cards are removed from active study queues until fixed
      }
      if (!matchesSelectedLevels(c)) return;
      if (c.isLeech || (c.lapses || 0) >= 3) leechCount += 1;
      if ((c.repetitions || 0) === 0 && (!c.nextReviewAt || c.nextReviewAt === 0)) {
        newCount += 1;
        dueCount += 1;
      } else if (c.nextReviewAt <= now) {
        dueCount += 1;
      }
    });

    return {
      total: flashcards.length,
      dueCount,
      newCount,
      leechCount,
      reportedCount,
      jpCount,
      frCount,
    };
  }, [flashcards, matchesSelectedLevels]);

  const getFilteredQueue = useCallback(
    (langFilter = 'all', deckMode = 'due', nowTs = Date.now()) => {
      return flashcards
        .filter((c) => {
          if (langFilter !== 'all' && c.lang !== langFilter) return false;
          if (deckMode === 'reported') {
            return Boolean(c.reported);
          }
          // Skip reported cards immediately from active review / new / leech queues
          if (c.reported) return false;
          if (!matchesSelectedLevels(c)) return false;
          if (deckMode === 'new') {
            return (c.repetitions || 0) === 0 && (!c.nextReviewAt || c.nextReviewAt === 0);
          }
          if (deckMode === 'leech') {
            return Boolean(c.isLeech) || (c.lapses || 0) >= 3;
          }
          // 'due': cards due now (including newly unreviewed cards)
          return !c.nextReviewAt || c.nextReviewAt <= nowTs;
        })
        .sort((a, b) => {
          // Prioritize leeches and overdue/relearning cards
          const aDue = a.nextReviewAt || 0;
          const bDue = b.nextReviewAt || 0;
          if (aDue !== bDue) return aDue - bDue;
          return (b.lapses || 0) - (a.lapses || 0);
        });
    },
    [flashcards, matchesSelectedLevels]
  );

  const reviewCard = useCallback(
    (cardId, rating) => {
      const now = Date.now();
      let becameLeech = false;

      setFlashcards((prev) =>
        prev.map((c) => {
          if (c.id !== cardId) return c;
          const updated = calculateSM2(c, rating, now);
          if (!c.isLeech && updated.isLeech) {
            becameLeech = true;
          }
          return updated;
        })
      );

      if (becameLeech && addToast) {
        addToast('该词条累计忘记达 3 次，已自动标记为「顽固词」并加入专项攻克队列！', 'warning', 4500);
      }
    },
    [setFlashcards, addToast]
  );

  const addCard = useCallback(
    (cardInput) => {
      const now = Date.now();
      const newCard = {
        id: generateId('card'),
        lang: cardInput.lang || 'jp',
        front: cardInput.front.trim(),
        reading: (cardInput.reading || '').trim(),
        pos: (cardInput.pos || '自定义词条').trim(),
        back: cardInput.back.trim(),
        example: (cardInput.example || '').trim(),
        exampleZh: (cardInput.exampleZh || '').trim(),
        tip: (cardInput.tip || '').trim(),
        interval: 0,
        repetitions: 0,
        easeFactor: 2.5,
        lapses: 0,
        isLeech: false,
        nextReviewAt: 0,
        updatedAt: now,
      };
      setFlashcards((prev) => [newCard, ...prev]);
      if (addToast) addToast(`已添加新词卡「${newCard.front}」`, 'success');
      return newCard;
    },
    [setFlashcards, addToast]
  );

  const importBatchCards = useCallback(
    (parsedRows) => {
      if (!parsedRows || parsedRows.length === 0) return 0;
      const now = Date.now();
      const newCards = parsedRows.map((row, idx) => ({
        id: generateId(`imp${idx}`),
        lang: row.lang || 'jp',
        front: row.front,
        reading: row.reading || '',
        pos: '批量导入',
        back: row.back,
        example: row.example || '',
        exampleZh: row.exampleZh || '',
        tip: '',
        interval: 0,
        repetitions: 0,
        easeFactor: 2.5,
        lapses: 0,
        isLeech: false,
        nextReviewAt: 0,
        updatedAt: now + idx,
      }));
      setFlashcards((prev) => [...newCards, ...prev]);
      if (addToast) addToast(`成功批量导入 ${newCards.length} 张 SRS 词卡！`, 'success');
      return newCards.length;
    },
    [setFlashcards, addToast]
  );

  const deleteCard = useCallback(
    (cardId) => {
      if (deleteFlashcard) {
        deleteFlashcard(cardId);
      } else {
        setFlashcards((prev) => prev.filter((c) => c.id !== cardId));
      }
      if (addToast) addToast('已删除该词卡', 'info');
    },
    [deleteFlashcard, setFlashcards, addToast]
  );

  const reportCard = useCallback(
    (cardId, { reason = '乱码 / 字体异常', note = '' }) => {
      const now = Date.now();
      setFlashcards((prev) =>
        prev.map((c) =>
          c.id === cardId
            ? {
                ...c,
                reported: true,
                reportInfo: {
                  reason,
                  note: note.trim(),
                  reportedAt: now,
                },
                updatedAt: now,
              }
            : c
        )
      );
      if (addToast) addToast(`已将该词卡标记为「已报错：${reason}」，可在筛选中随时复查修正！`, 'warning');
    },
    [setFlashcards, addToast]
  );

  const clearCardReport = useCallback(
    (cardId) => {
      const now = Date.now();
      setFlashcards((prev) =>
        prev.map((c) =>
          c.id === cardId
            ? {
                ...c,
                reported: false,
                reportInfo: null,
                updatedAt: now,
              }
            : c
        )
      );
      if (addToast) addToast('已解除该词卡的报错标记', 'success');
    },
    [setFlashcards, addToast]
  );

  const updateCard = useCallback(
    (cardId, patch) => {
      const now = Date.now();
      setFlashcards((prev) =>
        prev.map((c) =>
          c.id === cardId
            ? {
                ...c,
                ...patch,
                front: (patch.front ?? c.front).trim().normalize('NFC'),
                reading: (patch.reading ?? c.reading ?? '').trim().normalize('NFC'),
                back: (patch.back ?? c.back).trim().normalize('NFC'),
                example: (patch.example ?? c.example ?? '').trim().normalize('NFC'),
                exampleZh: (patch.exampleZh ?? c.exampleZh ?? '').trim().normalize('NFC'),
                tip: (patch.tip ?? c.tip ?? '').trim().normalize('NFC'),
                updatedAt: now,
              }
            : c
        )
      );
      if (addToast) addToast('已保存词卡内容修正！', 'success');
    },
    [setFlashcards, addToast]
  );

  return {
    stats,
    getFilteredQueue,
    reviewCard,
    addCard,
    importBatchCards,
    deleteCard,
    reportCard,
    clearCardReport,
    updateCard,
  };
}
