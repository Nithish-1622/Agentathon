import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { GlowBorder } from './glow-border';
import './glow-dialog.css';

interface GlowDialogProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export function GlowDialog({ title, children, onClose }: GlowDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();

  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="glow-dialog"
      aria-labelledby={heading}
      onCancel={onClose}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}
    >
      <GlowBorder radius={28} width={2} duration={5} glow={0.65}
        colors={['#bf811f', '#ffcc56', '#fffbe1', '#f6aa27']} contentClassName="glow-surface">
        <button type="button" aria-label="Close" onClick={onClose} className="glow-close">
          <X size={19} />
        </button>
        <div className="glow-body">
          <h2 id={heading}>{title}</h2>
          {children}
        </div>
      </GlowBorder>
    </dialog>
  );
}
