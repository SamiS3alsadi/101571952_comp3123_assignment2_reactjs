import { createContext, useCallback, useContext, useState } from 'react';

const NotifyContext = createContext(null);

// Small toast system: notify('Saved') or notify('Failed', 'danger').
export function NotifyProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const close = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const notify = useCallback(
    (message, type = 'success') => {
      const id = Date.now() + Math.random();
      setToasts((list) => [...list, { id, message, type }]);
      setTimeout(() => close(id), 4000);
    },
    [close]
  );

  return (
    <NotifyContext.Provider value={notify}>
      {children}
      <div className="toast-area" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`alert alert-${t.type} alert-dismissible shadow-sm`} role="alert">
            {t.message}
            <button type="button" className="btn-close" aria-label="Close" onClick={() => close(t.id)} />
          </div>
        ))}
      </div>
    </NotifyContext.Provider>
  );
}

export const useNotify = () => useContext(NotifyContext);
