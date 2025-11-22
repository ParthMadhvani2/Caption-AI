import { useState, useCallback } from 'react';

interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

export function useModal() {
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    title: '',
    message: '',
    type: 'info',
  });

  const showModal = useCallback(
    (title: string, message: string, type: ModalState['type'] = 'info') => {
      setModal({
        isOpen: true,
        title,
        message,
        type,
      });
    },
    []
  );

  const hideModal = useCallback(() => {
    setModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const showSuccess = useCallback(
    (title: string, message: string) => {
      showModal(title, message, 'success');
    },
    [showModal]
  );

  const showError = useCallback(
    (title: string, message: string) => {
      showModal(title, message, 'error');
    },
    [showModal]
  );

  const showWarning = useCallback(
    (title: string, message: string) => {
      showModal(title, message, 'warning');
    },
    [showModal]
  );

  const showInfo = useCallback(
    (title: string, message: string) => {
      showModal(title, message, 'info');
    },
    [showModal]
  );

  return {
    modal,
    showModal,
    hideModal,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
}

