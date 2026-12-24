import React, { useState, useEffect } from 'react';
import { Flag, Copy, Sparkles, Edit3, CheckCircle2, RotateCcw } from 'lucide-react';
import { Modal } from '../common/Modal';
import { copyTextToClipboard, launchGeminiWithPrompt } from '../../utils/storage';

const REPORT_REASONS = [
  '乱码 / 字体异常',
  '读音 / 音标有误',
  '释义 / 例句有误',
  '朗读异常',
  '其他问题',
];

export function ReportCardModal({
  open,
  onClose,
  card,
  onReportCard,
  onClearReport,
  onUpdateCard,
  addToast,
}) {
  const [tab, setTab] = useState('report'); // 'report' | 'edit'
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState('');

  // Inline edit fields
  const [front, setFront] = useState('');
  const [reading, setReading] = useState('');
  const [back, setBack] = useState('');
  const [example, setExample] = useState('');
  const [exampleZh, setExampleZh] = useState('');
  const [tip, setTip] = useState('');

  useEffect(() => {
    if (!open || !card) return;
    setTab('report');
    setReason(card.reportInfo?.reason || REPORT_REASONS[0]);
    setNote(card.reportInfo?.note || '');
    setFront(card.front || '');
    setReading(card.reading || '');
    setBack(card.back || '');
    setExample(card.example || '');
    setExampleZh(card.exampleZh || '');
    setTip(card.tip || '');
  }, [open, card]);

  if (!card) return null;

  const isJp = card.lang === 'jp';

  const handleSubmitReport = (e) => {
    e.preventDefault();
    onReportCard(card.id, { reason, note });
    onClose();
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    onUpdateCard(card.id, {
      front,
      reading,
      back,
      example,
      exampleZh,
      tip,
      reported: false,
      reportInfo: null,
    });
    onClose();
  };

  const handleCopyReport = async () => {
    const info = [
      `【词卡报错反馈】`,
      `词卡 ID：${card.id}（${isJp ? '日语' : '法语'}）`,
      `正面：${card.front}`,
      `读音/音标：${card.reading || '无'}`,
      `释义：${card.back}`,
      `例句：${card.example || '无'}`,
      `问题类型：${reason}`,
      `补充说明：${note.trim() || '无'}`,
      `设备/浏览器：${typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'}`,
    ].join('\n');
    const ok = await copyTextToClipboard(info);
    if (ok) {
      addToast?.('已复制报错详情，可直接发给我修复或记录！', 'success');
    } else {
      addToast?.('复制失败，请手动复制', 'warning');
    }
  };

  const handleGeminiVerify = () => {
    const langLabel = isJp ? '日语 N2' : '法语 B1';
    const prompt = `请帮我核对并修正下面这张${langLabel}学习词卡（我怀疑存在「${reason}」${
      note.trim() ? `：${note.trim()}` : ''
    }）：\n\n正面：${card.front}\n读音/音标：${card.reading || '无'}\n释义：${card.back}\n例句：${
      card.example || '无'
    }\n提示：${card.tip || '无'}\n\n请指出错误并给出修正后的完整词卡字段（正面、标准假名/简洁音标、释义、自然例句、语法提示）。`;
    launchGeminiWithPrompt(prompt, addToast);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="词卡报错与修正"
      subtitle={`ID: ${card.id} · ${isJp ? '日语 N2' : '法语 B1'} · ${card.front}`}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {/* Mode tabs */}
        <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setTab('report')}
            className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
              tab === 'report'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Flag className="w-3.5 h-3.5 text-amber-500" />
            <span>提交报错标记</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('edit')}
            className={`min-h-[40px] rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-all ${
              tab === 'edit'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Edit3 className="w-3.5 h-3.5 text-fr" />
            <span>直接编辑修正</span>
          </button>
        </div>

        {tab === 'report' ? (
          <form onSubmit={handleSubmitReport} className="space-y-4">
            {/* Reason chips */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                问题类型
              </label>
              <div className="flex flex-wrap gap-2">
                {REPORT_REASONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setReason(item)}
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                      reason === item
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                具体说明（选填）
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="例如：音标符号显示成方块、假名不对、中文解释有错别字…"
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {/* Quick actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopyReport}
                className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>复制报错详情</span>
              </button>
              <button
                type="button"
                onClick={handleGeminiVerify}
                className="min-h-[42px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-fr hover:bg-blue-50 dark:hover:bg-blue-950/40 inline-flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>让 Gemini 校对</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {card.reported ? (
                <button
                  type="button"
                  onClick={() => {
                    onClearReport(card.id);
                    onClose();
                  }}
                  className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 inline-flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>解除报错标记</span>
                </button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-semibold inline-flex items-center gap-1.5 shadow-xs"
                >
                  <Flag className="w-4 h-4" />
                  <span>标记报错</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleSaveEdit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  外语词条 *
                </label>
                <input
                  type="text"
                  value={front}
                  onChange={(e) => setFront(e.target.value)}
                  required
                  className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                  {isJp ? '假名读音' : '音标 / 读音'}
                </label>
                <input
                  type="text"
                  value={reading}
                  onChange={(e) => setReading(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-ipa"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                中文释义 *
              </label>
              <input
                type="text"
                value={back}
                onChange={(e) => setBack(e.target.value)}
                required
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                外语例句
              </label>
              <input
                type="text"
                value={example}
                onChange={(e) => setExample(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                例句翻译
              </label>
              <input
                type="text"
                value={exampleZh}
                onChange={(e) => setExampleZh(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                语法 / 变形提示
              </label>
              <input
                type="text"
                value={tip}
                onChange={(e) => setTip(e.target.value)}
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={onClose}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-600 dark:text-slate-300"
              >
                取消
              </button>
              <button
                type="submit"
                className="min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>保存修正并清除报错</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </Modal>
  );
}
