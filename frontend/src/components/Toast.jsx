import { useState, useCallback } from 'react';

let toastId = 0;

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = ++toastId;
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => {
      setToasts(t => t.filter(toast => toast.id !== id));
    }, 3000);
  }, []);

  return { toasts, showToast };
}

export function ToastContainer({ toasts }) {
  return (
    <div style={{
      position: 'fixed', top: '80px', left: '50%',
      transform: 'translateX(-50%)', zIndex: 200,
      display: 'flex', flexDirection: 'column',
      gap: '0.5rem', alignItems: 'center'
    }}>
      {toasts.map(toast => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {toast.type === 'success' ? '✅ ' : '❌ '}{toast.message}
        </div>
      ))}
    </div>
  );
}