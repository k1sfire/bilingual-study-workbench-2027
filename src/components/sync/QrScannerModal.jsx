import React, { useEffect, useRef, useState, useCallback } from 'react';
import jsQR from 'jsqr';
import { Camera, Image as ImageIcon, AlertCircle, RefreshCw } from 'lucide-react';
import { Modal } from '../common/Modal';

export function QrScannerModal({ open, onClose, onScanSuccess, addToast }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const fileInputRef = useRef(null);
  const cameraSnapInputRef = useRef(null);
  const handledRef = useRef(false);

  const [cameraState, setCameraState] = useState('starting'); // 'starting' | 'active' | 'error'
  const [errorMsg, setErrorMsg] = useState('');

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => {
        try {
          t.stop();
        } catch {
          // ignore
        }
      });
      streamRef.current = null;
    }
  }, []);

  const finishScan = useCallback(
    (decodedText) => {
      if (handledRef.current) return;
      handledRef.current = true;
      stopCamera();
      onScanSuccess?.(decodedText);
      onClose?.();
    },
    [onScanSuccess, onClose, stopCamera]
  );

  const startCamera = useCallback(async () => {
    stopCamera();
    handledRef.current = false;
    setCameraState('starting');
    setErrorMsg('');

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraState('error');
      setErrorMsg('当前环境不支持直接调用实时取景，请使用下方「拍照识别」或「从相册选图识别」。');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        stopCamera();
        return;
      }

      video.srcObject = stream;
      video.setAttribute('playsinline', 'true');
      await video.play();
      setCameraState('active');

      const scanFrame = () => {
        if (handledRef.current) return;
        const v = videoRef.current;
        const c = canvasRef.current;
        if (v && c && v.readyState === v.HAVE_ENOUGH_DATA && v.videoWidth > 0) {
          c.width = v.videoWidth;
          c.height = v.videoHeight;
          const ctx = c.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(v, 0, 0, c.width, c.height);
            const imgData = ctx.getImageData(0, 0, c.width, c.height);
            const code = jsQR(imgData.data, imgData.width, imgData.height, {
              inversionAttempts: 'dontInvert',
            });
            if (code && code.data) {
              finishScan(code.data);
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch (err) {
      setCameraState('error');
      const name = err?.name || '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setErrorMsg('摄像头权限未授予。可直接点击下方「拍照识别二维码」或「从相册选图」完成配对！');
      } else {
        setErrorMsg('无法开启实时摄像头预览，请使用下方「拍照识别」或「从相册选图识别」。');
      }
    }
  }, [stopCamera, finishScan]);

  useEffect(() => {
    if (open) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [open, startCamera, stopCamera]);

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        // Scale down huge camera photos for fast accurate QR decoding
        const maxSide = 1400;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) throw new Error('Canvas unavailable');
        ctx.drawImage(img, 0, 0, w, h);
        const imgData = ctx.getImageData(0, 0, w, h);
        const code = jsQR(imgData.data, imgData.width, imgData.height, {
          inversionAttempts: 'attemptBoth',
        });

        if (code && code.data) {
          finishScan(code.data);
        } else {
          addToast?.('未在图片中识别到清晰的二维码，请靠近对焦后重试！', 'warning');
        }
      } catch {
        addToast?.('图片二维码解析失败，请重试', 'error');
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      addToast?.('无法读取所选图片', 'error');
    };
    img.src = url;
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="扫一扫同步配对"
      subtitle="对准电脑端生成的「手机配对二维码」或「数据快传二维码」即可自动识别"
      maxWidth="max-w-md"
    >
      <div className="space-y-4">
        {/* Live Camera Viewfinder */}
        <div className="relative w-full aspect-square max-h-72 mx-auto rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center">
          <video
            ref={videoRef}
            muted
            playsInline
            className={`w-full h-full object-cover ${cameraState === 'active' ? 'block' : 'hidden'}`}
          />
          <canvas ref={canvasRef} className="hidden" />

          {cameraState === 'active' && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="w-52 h-52 rounded-2xl border-2 border-emerald-400/90 shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]" />
              <span className="absolute bottom-3 px-3 py-1 rounded-full bg-slate-900/75 text-white text-[11px] font-medium">
                将二维码放入框内自动识别…
              </span>
            </div>
          )}

          {cameraState === 'starting' && (
            <div className="text-center text-slate-300 space-y-2 p-4">
              <RefreshCw className="w-7 h-7 animate-spin mx-auto text-emerald-400" />
              <div className="text-xs">正在启动后置摄像头…</div>
            </div>
          )}

          {cameraState === 'error' && (
            <div className="text-center text-slate-200 space-y-3 p-5">
              <AlertCircle className="w-8 h-8 mx-auto text-amber-400" />
              <p className="text-xs leading-relaxed text-slate-300">{errorMsg}</p>
              <button
                type="button"
                onClick={startCamera}
                className="min-h-[38px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>重试摄像头</span>
              </button>
            </div>
          )}
        </div>

        {/* Fallback: Snap Photo or Pick from Album (works in any Android WebView without extra APK permissions) */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => cameraSnapInputRef.current?.click()}
            className="min-h-[46px] px-3 rounded-xl bg-jp hover:bg-jp-dark text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Camera className="w-4 h-4" />
            <span>拍照识别二维码</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[46px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <ImageIcon className="w-4 h-4 text-fr" />
            <span>从相册选图识别</span>
          </button>
        </div>

        <input
          ref={cameraSnapInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleImageFile}
          className="hidden"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageFile}
          className="hidden"
        />

        <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center leading-relaxed">
          支持识别电脑端「设置 → 双端云同步设置」里的配对二维码，或「二维码秒传」里的数据同步码。
        </p>
      </div>
    </Modal>
  );
}
