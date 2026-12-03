import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button, Card } from '../ui';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  title,
  description,
  confirmLabel = 'Hapus',
  cancelLabel = 'Batal',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-4" role="presentation">
      <Card
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-description"
        padding="md"
        className="w-full max-w-[480px] rounded-xl shadow-[var(--shadow-overlay)] animate-fadeIn"
      >
        <div className="flex items-start gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-md bg-danger-bg text-danger-fg">
            <AlertTriangle aria-hidden="true" className="size-5" />
          </div>
          <div>
            <h2 id="confirm-dialog-title" className="font-heading text-h4 text-foreground">
              {title}
            </h2>
            <p id="confirm-dialog-description" className="mt-1 text-body-s text-muted-foreground">
              {description}
            </p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Button type="button" variant="outline" disabled={loading} onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button type="button" variant="destructive" disabled={loading} isLoading={loading} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </Card>
    </div>
  );
};
