import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { MoreVertical } from 'lucide-react';
import { throttle } from '../../utils/performance';

const VARIANT_CLASSES = {
  default: 'text-ink hover:bg-canvas',
  teal: 'text-teal-600 hover:bg-teal-600/10',
  success: 'text-success hover:bg-success/10',
  warning: 'text-warning hover:bg-warning/10',
  danger: 'text-danger hover:bg-danger/10',
};

export default function RowActionsMenu({ actions = [], fallback = null }) {
  const visibleActions = actions.filter(Boolean);
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, openUp: false });
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;

    const close = () => setOpen(false);
    const throttledClose = throttle(close, 120);
    const onMouseDown = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      close();
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') close();
    };

    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', throttledClose, true);
    window.addEventListener('resize', throttledClose);

    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', throttledClose, true);
      window.removeEventListener('resize', throttledClose);
    };
  }, [open]);

  if (visibleActions.length === 0) {
    return fallback;
  }

  const handleToggle = (e) => {
    e.stopPropagation();
    if (open) {
      setOpen(false);
      return;
    }
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const menuWidth = 192;
      const estimatedHeight = visibleActions.length * 36 + 12;
      const openUp = window.innerHeight - rect.bottom < estimatedHeight + 12 && rect.top > estimatedHeight;
      setCoords({
        top: openUp ? rect.top - 6 : rect.bottom + 6,
        left: Math.max(8, Math.min(rect.right - menuWidth, window.innerWidth - menuWidth - 8)),
        openUp,
      });
    }
    setOpen(true);
  };

  return (
    <div
      className="inline-flex justify-end"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-label="Row actions"
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={handleToggle}
        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
          open
            ? 'bg-canvas text-ink'
            : 'text-muted hover:bg-canvas hover:text-ink'
        }`}
      >
        <MoreVertical className="h-4 w-4" />
      </button>

      {createPortal(
        <AnimatePresence>
          {open && (
            <motion.div
              ref={menuRef}
              role="menu"
              initial={{ opacity: 0, scale: 0.96, y: coords.openUp ? 4 : -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: coords.openUp ? 4 : -4 }}
              transition={{ duration: 0.12, ease: 'easeOut' }}
              style={{
                top: `${coords.top}px`,
                left: `${coords.left}px`,
                transform: coords.openUp ? 'translateY(-100%)' : undefined,
              }}
              onClick={(e) => e.stopPropagation()}
              className="fixed z-50 w-48 rounded-xl border border-edge bg-white p-1.5 shadow-xl"
            >
              {visibleActions.map((action) => {
                const Icon = action.icon;
                const variantClass = VARIANT_CLASSES[action.variant || 'default'] || VARIANT_CLASSES.default;
                return (
                  <button
                    key={action.label}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setOpen(false);
                      action.onClick();
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${variantClass}`}
                  >
                    {Icon && <Icon className="h-3.5 w-3.5 shrink-0" />}
                    <span className="truncate">{action.label}</span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </div>
  );
}
