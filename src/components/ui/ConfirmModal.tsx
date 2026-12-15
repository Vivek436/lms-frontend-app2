'use client';

import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, Info, Trash2 } from 'lucide-react';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    isLoading?: boolean;
    variant?: 'danger' | 'warning' | 'info';
}

const variantStyles = {
    danger: { icon: 'bg-red-50 text-red-600 ring-red-100', button: 'danger' as const, Icon: Trash2 },
    warning: { icon: 'bg-amber-50 text-amber-600 ring-amber-100', button: 'primary' as const, Icon: AlertTriangle },
    info: { icon: 'bg-primary-50 text-primary-600 ring-primary-100', button: 'primary' as const, Icon: Info },
};

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    isLoading = false,
    variant = 'danger',
}) => {
    const styles = variantStyles[variant];
    const Icon = styles.Icon;

    return (
        <Modal isOpen={isOpen} onClose={isLoading ? () => { } : onClose} title={title} size="sm">
            <div className="space-y-5">
                <div className="flex items-start gap-4">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-8 ${styles.icon}`}>
                        <Icon className="h-5 w-5" />
                    </div>
                    <p className="pt-2 text-sm text-slate-600 leading-relaxed">{message}</p>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                    <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
                        {cancelText}
                    </Button>
                    <Button type="button" variant={styles.button} onClick={onConfirm} isLoading={isLoading}>
                        {confirmText}
                    </Button>
                </div>
            </div>
        </Modal>
    );
};
