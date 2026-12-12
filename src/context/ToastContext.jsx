import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, typeOrError = "success", duration = 3000) => {
      const type =
        typeof typeOrError === "boolean"
          ? typeOrError
            ? "error"
            : "success"
          : typeOrError || "success";
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, message, type }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const icons = {
    success: "✅",
    error: "❌",
    warning: "⚠️",
    info: "ℹ️",
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div id="hesea-toast-container">
        {toasts.map((t) => (
          <div key={t.id} className={`hesea-toast ${t.type}`}>
            <span className="hesea-toast-icon">{icons[t.type] || icons.info}</span>
            <div className="hesea-toast-body">{t.message}</div>
            <button
              type="button"
              className="hesea-toast-close"
              aria-label="Tutup"
              onClick={() => removeToast(t.id)}
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
