import { useState, useRef, useEffect, useCallback } from 'react';

const HORIZONTAL_LOCK_PX = 10;
const VERTICAL_LOCK_PX = 10;
const TRIGGER_DISTANCE_PX = 56;
const QUICK_SWIPE_DISTANCE_PX = 30;
const QUICK_SWIPE_VELOCITY = 0.3; // px per ms
const MAX_DRAG_OFFSET_PX = 110;

function isInteractiveOrScrollableTarget(startEl) {
  let el = startEl;
  while (el && el !== document.body && el !== document.documentElement) {
    const tag = el.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) {
      return true;
    }
    if (
      el.getAttribute?.('role') === 'dialog' ||
      el.getAttribute?.('aria-modal') === 'true' ||
      el.getAttribute?.('data-no-tab-swipe') === 'true'
    ) {
      return true;
    }
    if (el.scrollWidth > el.clientWidth + 6) {
      const style = window.getComputedStyle(el);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * 60fps native-feel mobile swipe navigation hook:
 * - Uses non-passive native touchmove to lock vertical scroll during horizontal swipes (zero vertical drift).
 * - Updates GPU-composited translate3d directly on containerRef during drag (zero React re-render jank).
 * - Emits directional enterAnimation ('from-right' | 'from-left') for silky page handoff on commit.
 */
export function useSwipeNavigation({
  containerRef,
  tabs,
  activeTab,
  disabled = false,
  canSwipeBackSubpage = false,
  onSwipeBackSubpage,
  onSelectTab,
}) {
  const [indicator, setIndicator] = useState({ label: '', direction: null });
  const [enterAnim, setEnterAnim] = useState({ seq: 0, direction: null });

  const propsRef = useRef({
    tabs,
    activeTab,
    disabled,
    canSwipeBackSubpage,
    onSwipeBackSubpage,
    onSelectTab,
  });
  propsRef.current = {
    tabs,
    activeTab,
    disabled,
    canSwipeBackSubpage,
    onSwipeBackSubpage,
    onSelectTab,
  };

  const cleanupTimerRef = useRef(null);
  const animTimerRef = useRef(null);

  const clearContainerStyle = useCallback((el, immediate = true) => {
    if (!el) return;
    if (cleanupTimerRef.current) {
      clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
    }
    if (immediate) {
      el.style.transition = '';
      el.style.transform = '';
      el.style.opacity = '';
      el.style.willChange = '';
    } else {
      el.style.transition =
        'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease-out';
      el.style.transform = 'translate3d(0px, 0, 0)';
      el.style.opacity = '1';
      cleanupTimerRef.current = setTimeout(() => {
        el.style.transition = '';
        el.style.transform = '';
        el.style.opacity = '';
        el.style.willChange = '';
        cleanupTimerRef.current = null;
      }, 230);
    }
  }, []);

  const triggerEnterAnim = useCallback((direction) => {
    if (animTimerRef.current) {
      clearTimeout(animTimerRef.current);
      animTimerRef.current = null;
    }
    setEnterAnim((prev) => ({ seq: prev.seq + 1, direction }));
    animTimerRef.current = setTimeout(() => {
      setEnterAnim((prev) => ({ ...prev, direction: null }));
      animTimerRef.current = null;
    }, 280);
  }, []);

  useEffect(() => {
    const el = containerRef?.current;
    if (!el) return undefined;

    const gesture = {
      tracking: false,
      locked: null, // null | 'horizontal' | 'vertical'
      startX: 0,
      startY: 0,
      startTime: 0,
      lastDx: 0,
      shownLabel: '',
      shownDir: null,
    };

    const getNeighbor = (dx) => {
      const { tabs: curTabs, activeTab: curTab, canSwipeBackSubpage: canBack } = propsRef.current;
      const idx = curTabs.findIndex((t) => t.id === curTab);
      if (idx === -1) {
        return { canNavigate: false, label: '', nextTabId: null, isSubpageBack: false };
      }

      if (dx > 0) {
        if (canBack) {
          return { canNavigate: true, label: '返回设置', nextTabId: null, isSubpageBack: true };
        }
        if (idx > 0) {
          return {
            canNavigate: true,
            label: curTabs[idx - 1].label,
            nextTabId: curTabs[idx - 1].id,
            isSubpageBack: false,
          };
        }
        return { canNavigate: false, label: '', nextTabId: null, isSubpageBack: false };
      }

      if (canBack) {
        return { canNavigate: false, label: '', nextTabId: null, isSubpageBack: false };
      }
      if (idx < curTabs.length - 1) {
        return {
          canNavigate: true,
          label: curTabs[idx + 1].label,
          nextTabId: curTabs[idx + 1].id,
          isSubpageBack: false,
        };
      }
      return { canNavigate: false, label: '', nextTabId: null, isSubpageBack: false };
    };

    const updateIndicator = (label, direction) => {
      if (gesture.shownLabel !== label || gesture.shownDir !== direction) {
        gesture.shownLabel = label;
        gesture.shownDir = direction;
        setIndicator({ label, direction });
      }
    };

    const cancelGesture = (animateBack = true) => {
      const wasHorizontal = gesture.locked === 'horizontal';
      gesture.tracking = false;
      gesture.locked = null;
      gesture.lastDx = 0;
      updateIndicator('', null);
      if (wasHorizontal) {
        clearContainerStyle(el, !animateBack);
      }
    };

    const onTouchStart = (e) => {
      if (propsRef.current.disabled) return;
      if (window.innerWidth >= 768) return;
      if (!e.touches || e.touches.length !== 1) {
        cancelGesture(false);
        return;
      }
      if (isInteractiveOrScrollableTarget(e.target)) {
        cancelGesture(false);
        return;
      }
      const touch = e.touches[0];
      gesture.tracking = true;
      gesture.locked = null;
      gesture.startX = touch.clientX;
      gesture.startY = touch.clientY;
      gesture.startTime = Date.now();
      gesture.lastDx = 0;
    };

    const onTouchMove = (e) => {
      if (!gesture.tracking) return;
      if (!e.touches || e.touches.length !== 1) {
        cancelGesture(true);
        return;
      }

      const touch = e.touches[0];
      const dx = touch.clientX - gesture.startX;
      const dy = touch.clientY - gesture.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (gesture.locked === null) {
        if (absY >= VERTICAL_LOCK_PX && absY >= absX) {
          gesture.locked = 'vertical';
          return;
        }
        if (absX >= HORIZONTAL_LOCK_PX && absX > absY * 1.25) {
          gesture.locked = 'horizontal';
          if (cleanupTimerRef.current) {
            clearTimeout(cleanupTimerRef.current);
            cleanupTimerRef.current = null;
          }
          el.style.transition = 'none';
          el.style.willChange = 'transform, opacity';
        } else {
          return;
        }
      }

      if (gesture.locked !== 'horizontal') return;

      // Prevent vertical page scroll/drift while horizontally swiping!
      if (e.cancelable) {
        e.preventDefault();
      }

      gesture.lastDx = dx;
      const neighbor = getNeighbor(dx);

      let offset = 0;
      let opacity = 1;
      if (neighbor.canNavigate) {
        // Smooth progressive resistance curve
        offset = Math.sign(dx) * Math.min(MAX_DRAG_OFFSET_PX, absX * 0.68);
        opacity = Math.max(0.84, 1 - (Math.abs(offset) / MAX_DRAG_OFFSET_PX) * 0.16);
      } else {
        // Soft rubber-band bounce at leftmost/rightmost edge
        offset = Math.sign(dx) * Math.min(20, absX * 0.18);
      }

      el.style.transform = `translate3d(${offset.toFixed(1)}px, 0, 0)`;
      el.style.opacity = opacity.toFixed(3);

      if (neighbor.canNavigate && absX >= 28) {
        updateIndicator(neighbor.label, dx > 0 ? 'prev' : 'next');
      } else {
        updateIndicator('', null);
      }
    };

    const onTouchEnd = () => {
      if (!gesture.tracking || gesture.locked !== 'horizontal') {
        cancelGesture(false);
        return;
      }

      const dx = gesture.lastDx;
      const absX = Math.abs(dx);
      const elapsed = Math.max(1, Date.now() - gesture.startTime);
      const velocity = absX / elapsed;
      const triggered =
        absX >= TRIGGER_DISTANCE_PX ||
        (absX >= QUICK_SWIPE_DISTANCE_PX && velocity >= QUICK_SWIPE_VELOCITY);

      const neighbor = getNeighbor(dx);
      gesture.tracking = false;
      gesture.locked = null;
      gesture.lastDx = 0;
      updateIndicator('', null);

      if (!triggered || !neighbor.canNavigate) {
        clearContainerStyle(el, false);
        return;
      }

      // Reset drag transform immediately and play crisp directional enter animation on the new page
      clearContainerStyle(el, true);
      const enterDir = dx < 0 ? 'from-right' : 'from-left';
      triggerEnterAnim(enterDir);

      if (neighbor.isSubpageBack) {
        propsRef.current.onSwipeBackSubpage?.();
      } else if (neighbor.nextTabId) {
        propsRef.current.onSelectTab?.(neighbor.nextTabId);
      }
    };

    const onTouchCancel = () => cancelGesture(true);

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchCancel, { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchCancel);
      clearContainerStyle(el, true);
      if (animTimerRef.current) clearTimeout(animTimerRef.current);
    };
  }, [containerRef, clearContainerStyle, triggerEnterAnim]);

  return {
    indicator,
    enterAnim,
  };
}
