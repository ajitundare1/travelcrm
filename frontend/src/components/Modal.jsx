import { X } from 'lucide-react';
import { useEffect } from 'react';

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  maxWidth = 'max-w-2xl',
  icon: Icon
}) {

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999]">

      {/* BACKDROP */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/60"
      />

      {/* MODAL WRAPPER */}
      <div className="flex items-center justify-center min-h-screen p-4">

        {/* MODAL CARD */}
        <div
          className={`
            relative w-full ${maxWidth}
            bg-white dark:bg-gray-900
            rounded-[2rem]
            shadow-2xl
            border border-gray-100 dark:border-gray-800
            overflow-hidden
            animate-in zoom-in-95 duration-200
            max-h-[90vh]
            flex flex-col
          `}
        >

          {/* HEADER */}
          <div className="flex items-start justify-between px-7 py-6 border-b border-gray-100 dark:border-gray-800">

            <div className="flex items-center gap-4">

              {Icon && (
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Icon size={22} />
                </div>
              )}

              <div>
                <h2 className="text-xl font-black text-gray-900 dark:text-white">
                  {title}
                </h2>

                {description && (
                  <p className="text-xs font-bold tracking-widest uppercase text-gray-400 mt-1">
                    {description}
                  </p>
                )}
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-gray-50 dark:bg-gray-800 flex items-center justify-center text-gray-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-all"
            >
              <X size={20} />
            </button>
          </div>

          {/* BODY */}
          <div className="flex-1 overflow-y-auto px-7 py-6 custom-scrollbar">
            {children}
          </div>

        </div>
      </div>
    </div>
  );
}