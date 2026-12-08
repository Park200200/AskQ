import { useEffect, useRef, useState } from 'react';
import { IconEdit, IconSettings, IconTrash } from './Icons';

interface ActionMenuProps {
  onEdit: () => void;
  onDelete: () => void;
  ariaLabel?: string;
}

export function ActionMenu({ onEdit, onDelete, ariaLabel = '설정 메뉴' }: ActionMenuProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div className="action-menu" ref={ref}>
      <button
        type="button"
        className={`btn btn-ghost btn-xs action-menu-trigger ${open ? 'open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <IconSettings className="icon-xs" />
      </button>

      {open && (
        <ul className="action-menu-dropdown" role="menu">
          <li role="none">
            <button
              type="button"
              role="menuitem"
              className="action-menu-item"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                onEdit();
              }}
            >
              <IconEdit className="icon-xs" />
              <span>수정</span>
            </button>
          </li>
          <li role="none">
            <button
              type="button"
              role="menuitem"
              className="action-menu-item danger"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                onDelete();
              }}
            >
              <IconTrash className="icon-xs" />
              <span>삭제</span>
            </button>
          </li>
        </ul>
      )}
    </div>
  );
}
