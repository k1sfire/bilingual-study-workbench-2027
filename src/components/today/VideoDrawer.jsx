import React, { useState, useEffect } from 'react';
import { X, ExternalLink, Video, BookMarked, Layers, Play, Pin } from 'lucide-react';
import { parseVideoEmbed } from '../../utils/youtube';

export function VideoDrawer({
  open,
  onClose,
  resource,
  defaultLang = 'jp',
  activeStageHint = '',
  onPinToTask,
  onAddMistake,
  onAddCard,
  addToast,
}) {
  const [customVideoUrl, setCustomVideoUrl] = useState('');
  const [activeUrl, setActiveUrl] = useState(resource?.url || '');
  const [noteTarget, setNoteTarget] = useState('mistake'); // 'mistake' | 'card'
  const [lang, setLang] = useState(defaultLang === 'fr' ? 'fr' : 'jp');
  const [primaryText, setPrimaryText] = useState('');
  const [secondaryText, setSecondaryText] = useState('');
  const [readingText, setReadingText] = useState('');

  useEffect(() => {
    if (resource?.url) {
      setActiveUrl(resource.url);
      setCustomVideoUrl('');
    }
  }, [resource]);

  useEffect(() => {
    setLang(defaultLang === 'fr' ? 'fr' : 'jp');
  }, [defaultLang]);

  if (!open) return null;

  const parsed = parseVideoEmbed(activeUrl);

  const handleLoadCustomUrl = (e) => {
    e.preventDefault();
    const cleaned = customVideoUrl.trim();
    if (!cleaned) return;
    setActiveUrl(cleaned);
    addToast?.('已加载新视频链接到内嵌播放器', 'success', 2000);
  };

  const handleSaveNote = (e) => {
    e.preventDefault();
    if (!primaryText.trim() || !secondaryText.trim()) {
      addToast?.('请填写生词/原句以及释义/解析', 'warning');
      return;
    }

    if (noteTarget === 'mistake') {
      onAddMistake({
        lang,
        category: '听力',
        sentence: primaryText.trim(),
        analysis: secondaryText.trim(),
        status: 'pending',
      });
    } else {
      onAddCard({
        lang,
        front: primaryText.trim(),
        reading: readingText.trim(),
        pos: '视频精听笔记',
        back: secondaryText.trim(),
        example: '',
        exampleZh: '',
        tip: `摘录自：${resource?.label || '视频学习抽屉'}`,
      });
    }
    setPrimaryText('');
    setSecondaryText('');
    setReadingText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-jp">
              <Video className="w-3.5 h-3.5" />
              <span>专注观看抽屉 · 边看边记</span>
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
              {resource?.label || '视频学习播放器'}
            </h3>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {activeUrl && (
              <a
                href={activeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">新标签打开</span>
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭视频抽屉"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Player Area */}
          {parsed.embedUrl ? (
            <div className="space-y-2">
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-inner">
                {parsed.kind === 'direct-video' ? (
                  <video
                    src={parsed.embedUrl}
                    controls
                    playsInline
                    className="w-full h-full"
                  />
                ) : (
                  <iframe
                    src={parsed.embedUrl}
                    title={resource?.label || '嵌入式学习视频'}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {parsed.kind === 'bilibili'
                    ? `B站内嵌播放器已就绪（${parsed.videoId}${parsed.page && parsed.page !== '1' ? ` · P${parsed.page}` : ''}，国内直连无需代理）。`
                    : parsed.kind === 'direct-video'
                    ? '原生视频播放器已就绪。'
                    : 'YouTube 无追踪内嵌模式已就绪（若网络受限可点右上角新标签打开）。'}
                </p>
                {onPinToTask && activeUrl && activeUrl !== resource?.url && (
                  <button
                    type="button"
                    onClick={() => {
                      const defaultName =
                        parsed.kind === 'bilibili'
                          ? `B站网课 ${parsed.videoId}${parsed.page && parsed.page !== '1' ? ` P${parsed.page}` : ''}`
                          : '我的收藏网课视频';
                      onPinToTask(defaultName, activeUrl);
                      addToast?.('已固定到今日任务资源栏，下次一键内嵌播放！', 'success');
                    }}
                    className="min-h-[32px] px-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 shrink-0"
                  >
                    <Pin className="w-3 h-3" />
                    <span>固定到今日任务</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950/60 p-5 space-y-3">
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                粘贴任意单集视频链接，即可在本页直接内嵌播放
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                支持 <strong>B站单集/分P课程</strong>（<code className="px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">bilibili.com/video/BV...</code>，国内直连秒播）、<strong>YouTube 单集/播放列表</strong>（<code className="px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">watch?v=</code> / <code className="px-1 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800">youtu.be/</code>）以及 <strong>MP4 视频直链</strong>。注：YouTube 频道主页限制 iframe 嵌入，挑选单集后粘贴下方即可。
              </p>
              <div className="flex flex-wrap gap-2">
                {activeUrl && (
                  <a
                    href={activeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-jp hover:bg-jp-dark text-white text-xs font-semibold shadow-sm"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>打开「{resource?.label || '视频源'}」选课</span>
                  </a>
                )}
                <a
                  href={`https://search.bilibili.com/all?keyword=${encodeURIComponent(
                    activeStageHint || (lang === 'fr' ? '法语零基础入门 语法' : '日语五十音图 零基础')
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-fr" />
                  <span>去 B站找本阶段网课</span>
                </a>
              </div>
            </div>
          )}

          {/* Switch / Paste single video URL */}
          <form onSubmit={handleLoadCustomUrl} className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={customVideoUrl}
              onChange={(e) => setCustomVideoUrl(e.target.value)}
              placeholder="粘贴 YouTube 单集视频或 B站 BV 链接，立即在此内嵌播放…"
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-jp"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 hover:opacity-90"
            >
              <Play className="w-4 h-4" />
              <span>内嵌播放</span>
            </button>
          </form>

          {/* Quick Note Capture (Mistake or SRS Card) */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                ✍️ 边看边记：生词 / 错题直达录入
              </h4>
              <div className="inline-flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-0.5">
                <button
                  type="button"
                  onClick={() => setNoteTarget('mistake')}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                    noteTarget === 'mistake'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-500'
                  }`}
                >
                  <BookMarked className="w-3.5 h-3.5" />
                  <span>记入错题本</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNoteTarget('card')}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
                    noteTarget === 'card'
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'text-slate-500'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>加入 SRS 词卡</span>
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveNote} className="space-y-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setLang('jp')}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                    lang === 'jp'
                      ? 'bg-jp text-white border-jp'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  日语 N2
                </button>
                <button
                  type="button"
                  onClick={() => setLang('fr')}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold border transition-colors ${
                    lang === 'fr'
                      ? 'bg-fr text-white border-fr'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  法语 B1
                </button>
              </div>

              <input
                type="text"
                value={primaryText}
                onChange={(e) => setPrimaryText(e.target.value)}
                placeholder={
                  noteTarget === 'mistake'
                    ? '记录听错的句子 / 易混淆表达…'
                    : '输入生词或核心短语（词卡正面）…'
                }
                required
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-jp"
              />

              {noteTarget === 'card' && (
                <input
                  type="text"
                  value={readingText}
                  onChange={(e) => setReadingText(e.target.value)}
                  placeholder={lang === 'jp' ? '假名读音（选填，如：おぼえる）' : '音标或动词变位提示（选填）'}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-jp"
                />
              )}

              <textarea
                rows={3}
                value={secondaryText}
                onChange={(e) => setSecondaryText(e.target.value)}
                placeholder={
                  noteTarget === 'mistake'
                    ? '填写正确语法解析 / 听力要点…'
                    : '填写中文释义与用法提示（词卡背面）…'
                }
                required
                className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-jp"
              />

              <button
                type="submit"
                className={`w-full min-h-[46px] rounded-xl font-semibold text-sm text-white shadow-sm transition-colors ${
                  lang === 'fr' ? 'bg-fr hover:bg-fr-dark' : 'bg-jp hover:bg-jp-dark'
                }`}
              >
                {noteTarget === 'mistake' ? '保存到双语错题本' : '立即生成 SRS 词卡'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
