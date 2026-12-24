import React, { useState, useMemo } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { QrCode, Copy, Link2, Download, Check, ScanLine } from 'lucide-react';
import { copyTextToClipboard } from '../../utils/storage';
import { encodeCompactSyncCode, decodeCompactSyncCode } from '../../utils/mergeData';

const MAX_QR_URL_LENGTH = 2200;

export function QuickTransferPanel({ state, onPreviewImport, onOpenScanner, addToast }) {
  const [pasteInput, setPasteInput] = useState('');
  const [copiedType, setCopiedType] = useState('');

  const { compressedCode, directUrl, canRenderQr, qrValue } = useMemo(() => {
    try {
      const code = encodeCompactSyncCode(state);
      const isNative =
        typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());
      const base = isNative
        ? 'https://k1sfire.github.io/bilingual-study-workbench-2027/'
        : typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://k1sfire.github.io/bilingual-study-workbench-2027/';
      const url = `${base}#sync=${code}`;
      const fitsUrlInQr = url.length <= MAX_QR_URL_LENGTH;
      const fitsCodeInQr = code.length <= MAX_QR_URL_LENGTH;

      return {
        compressedCode: code,
        directUrl: url,
        canRenderQr: fitsUrlInQr || fitsCodeInQr,
        qrValue: fitsUrlInQr ? url : code,
      };
    } catch {
      return { compressedCode: '', directUrl: '', canRenderQr: false, qrValue: '' };
    }
  }, [state]);

  const handleCopy = async (text, label, key) => {
    const ok = await copyTextToClipboard(text);
    if (ok) {
      setCopiedType(key);
      setTimeout(() => setCopiedType(''), 2000);
      addToast(`已复制${label}，可直接在另一端粘贴导入！`, 'success');
    } else {
      addToast('复制失败，请手动选中复制', 'warning');
    }
  };

  const handleParsePaste = () => {
    let raw = pasteInput.trim();
    if (!raw) {
      addToast('请先粘贴压缩同步口令或 #sync= 直达链接', 'warning');
      return;
    }

    // Extract code if user pasted a full #sync= URL
    const hashIdx = raw.indexOf('#sync=');
    if (hashIdx !== -1) {
      raw = raw.slice(hashIdx + 6).trim();
    }

    try {
      const parsed = decodeCompactSyncCode(raw);
      if (!parsed) throw new Error('数据结构不匹配');
      setPasteInput('');
      onPreviewImport(parsed, '同步口令数据');
    } catch {
      addToast('无法解析该同步口令，请确认是否完整复制未截断！', 'error');
    }
  };

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 shadow-sm space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900 dark:text-white inline-flex items-center gap-2">
          <QrCode className="w-5 h-5 text-fr" />
          <span>零配置秒传：二维码扫码 & 压缩同步口令</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          使用 LZString 实时压缩全量学习数据（{compressedCode.length} 字符），手机扫码或粘贴口令即可瞬间跨端同步。
        </p>
      </div>

      {/* QR Code + Copy Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 p-4">
        <div className="sm:col-span-5 flex flex-col items-center justify-center">
          {canRenderQr ? (
            <div className="p-3 bg-white rounded-2xl shadow-xs border border-slate-200">
              <QRCodeSVG value={qrValue} size={160} level="L" includeMargin={false} />
            </div>
          ) : (
            <div className="w-40 h-40 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-center p-3 text-xs text-slate-500">
              <QrCode className="w-8 h-8 mb-1.5 opacity-40" />
              <span>当前数据量较大，请使用右侧「一键复制同步码」或云同步</span>
            </div>
          )}
          <span className="text-[11px] text-slate-400 mt-2 text-center">
            {directUrl.length <= MAX_QR_URL_LENGTH
              ? '扫码直达 #sync 链接，自动弹出导入确认'
              : '数据较长时建议使用同步码或 Supabase 云同步'}
          </span>
        </div>

        <div className="sm:col-span-7 space-y-2.5">
          <button
            type="button"
            onClick={() => handleCopy(compressedCode, '压缩同步码', 'code')}
            className="w-full min-h-[44px] px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
          >
            {copiedType === 'code' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedType === 'code' ? '已复制压缩同步码' : '一键复制同步码'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy(directUrl, '#sync 直达同步链接', 'url')}
            className="w-full min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            {copiedType === 'url' ? <Check className="w-4 h-4 text-emerald-500" /> : <Link2 className="w-4 h-4 text-fr" />}
            <span>{copiedType === 'url' ? '已复制直达链接' : '复制 #sync 直达链接'}</span>
          </button>

          <div className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            支持通过微信文件传输助手发给手机，打开直达链接或粘贴同步码即可预览并智能合并。
          </div>
        </div>
      </div>

      {/* Paste Sync Code Import */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
          粘贴另一端的同步码（或直达链接）导入
        </label>
        <textarea
          rows={3}
          value={pasteInput}
          onChange={(e) => setPasteInput(e.target.value)}
          placeholder="在此粘贴压缩同步码或带 #sync=... 的链接，点击下方按钮预览数据摘要…"
          className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-fr"
        />
        <div className="flex flex-col sm:flex-row gap-2">
          {onOpenScanner && (
            <button
              type="button"
              onClick={onOpenScanner}
              className="md:hidden w-full min-h-[44px] px-5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <ScanLine className="w-4 h-4" />
              <span>扫一扫同步二维码导入</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleParsePaste}
            className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-fr hover:bg-fr-dark text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>粘贴同步码导入（先预览摘要）</span>
          </button>
        </div>
      </div>
    </section>
  );
}
