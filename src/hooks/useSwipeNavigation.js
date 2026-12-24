import { useState, useRef, useCallback } from 'react';

const HORIZONTAL_LOCK_PX = 14;
const VERTICAL_LOCK_PX = 10;
const TRIGGER_DISTANCE_PX = 64;
const QUICK_SWIPE_DISTANCE_PX = 36;
const QUICK_SWIPE_VELOCITY = 0.35; // px per ms
const MAX_OFFSET_PX = 48;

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
    // Respect genuinely horizontally scrollable containers (e.g. yearly heatmap)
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
 * Mobile horizontal swipe gesture hook for switching bottom-nav tabs
 * (and swiping right to go back from Settings subpages).
 */
export function useSwipeNavigation({
  tabs,
  activeTab,
  disabled = false,
  canSwipeBackSubpage = false,
  onSwipeBackSubpage,
  onSelectTab,
}) {
  const [swipeState, setSwipeState] = useState({
    active: false,
    offsetX: 0,
    targetLabel: '',
    direction: null, // 'prev' | 'next' | null
  });

  const gestureRef = useRef({
    tracking: false,
    locked: null, // null | 'horizontal' | 'vertical'
    startX: 0,
    startY: 0,
    startTime: 0,
    lastDx: 0,
  });

  const resetGesture = useCallback(() => {
    gestureRef.current.tracking = false;
    gestureRef.current.locked = null;
    gestureRef.current.lastDx = 0;
    setSwipeState((prev) =>
      prev.active || prev.offsetX !== 0
        ? { active: false, offsetX: 0, targetLabel: '', direction: null }
        : prev
    );
  }, []);

  const getNeighborInfo = useCallback(
    (dx) => {
      const currentIdx = tabs.findIndex((t) => t.id === activeTab);
      if (currentIdx === -1) return { canNavigate: false, label: '', nextTabId: null, isSubpageBack: false };

      if (dx > 0) {
        // Swiping right -> go back from Settings subpage OR previous tab
        if (canSwipeBackSubpage) {
          return { canNavigate: true, label: '返回设置', nextTabId: null, isSubpageBack: true };
        }
        if (currentIdx > 0) {
          const prevTab = tabs[currentIdx - 1];
          return { canNavigate: true, label: prevTab.label, nextTabId: prevTab.id, isSubpageBack: false };
        }
        return { canNavigate: false, label: '', nextTabId: null, isSubpageBack: false };
      }

      // dx < 0: Swiping left -> next tab (disabled while inside Settings subpage)
      if (canSwipeBackSubpage) {
        return { canNavigate: false, label: '', nextTabId: null, isSubpageBack: false };
      }
      if (currentIdx < tabs.length - 1) {
        const nextTab = tabs[currentIdx + 1];
        return { canNavigate: true, label: nextTab.label, nextTabId: nextTab.id, isSubpageBack: false };
      }
      return { canNavigate: false, label: '', nextTabId: null, isSubpageBack: false };
    },
    [tabs, activeTab, canSwipeBackSubpage]
  );

  const onTouchStart = useCallback(
    (e) => {
      if (disabled) return;
      if (typeof window !== 'undefined' && window.innerWidth >= 768) return;
      if (!e.touches || e.touches.length !== 1) {
        resetGesture();
        return;
      }
      if (isInteractiveOrScrollableTarget(e.target)) {
        resetGesture();
        return;
      }
      const touch = e.touches[0];
      gestureRef.current = {
        tracking: true,
        locked: null,
        startX: touch.clientX,
        startY: touch.clientY,
        startTime: Date.now(),
        lastDx: 0,
      };
    },
    [disabled, resetGesture]
  );

  const onTouchMove = useCallback(
    (e) => {
      const g = gestureRef.current;
      if (!g.tracking) return;
      if (!e.touches || e.touches.length !== 1) {
        resetGesture();
        return;
      }

      const touch = e.touches[0];
      const dx = touch.clientX - g.startX;
      const dy = touch.clientY - g.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);

      if (g.locked === null) {
        if (absY >= VERTICAL_LOCK_PX && absY * 1.15 >= absX) {
          g.locked = 'vertical';
          return;
        }
        if (absX >= HORIZONTAL_LOCK_PX && absX > absY * 1.35) {
          g.locked = 'horizontal';
        } else {
          return;
        }
      }

      if (g.locked !== 'horizontal') return;

      g.lastDx = dx;
      const neighbor = getNeighborInfo(dx);
      const damped = neighbor.canNavigate
        ? Math.sign(dx) * Math.min(MAX_OFFSET_PX, absX * 0.45)
        : Math.sign(dx) * Math.min(14, absX * 0.14);

      setSwipeState({
        active: true,
        offsetX: damped,
        targetLabel: neighbor.canNavigate && absX >= 26 ? neighbor.label : '',
        direction: neighbor.canNavigate ? (dx > 0 ? 'prev' : 'next') : null,
      });
    },
    [getNeighborInfo, resetGesture]
  );

  const onTouchEnd = useCallback(() => {
    const g = gestureRef.current;
    if (!g.tracking || g.locked !== 'horizontal') {
      resetGesture();
      return;
    }

    const dx = g.lastDx;
    const absX = Math.abs(dx);
    const elapsed = Math.max(1, Date.now() - g.startTime);
    const velocity = absX / elapsed;
    const triggered =
      absX >= TRIGGER_DISTANCE_PX ||
      (absX >= QUICK_SWIPE_DISTANCE_PX && velocity >= QUICK_SWIPE_VELOCITY);

    resetGesture();

    if (!triggered) return;

    const neighbor = getNeighborInfo(dx);
    if (!neighbor.canNavigate) return;

    if (neighbor.isSubpageBack) {
      onSwipeBackSubpage?.();
    } else if (neighbor.nextTabId) {
      onSelectTab?.(neighbor.nextTabId);
    }
  }, [getNeighborInfo, onSelectTab, onSwipeBackSubpage, resetGesture]);

  return {
    swipeState,
    bindSwipeHandlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel: resetGesture,
    },
  };
}
