import { AlertOctagon, X } from "lucide-react";
import { useApp } from "../context/AppContext";

export function ErrorModal() {
  const { criticalError, dismissCriticalError } = useApp();

  if (!criticalError) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={dismissCriticalError}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-red-200 dark:border-red-900/60 overflow-hidden">
        {/* Red top accent */}
        <div className="h-1.5 bg-gradient-to-r from-red-500 to-red-600" />

        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-100 dark:bg-red-950/50 flex items-center justify-center">
              <AlertOctagon className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                  {criticalError.title}
                </h3>
                <button
                  onClick={dismissCriticalError}
                  className="flex-shrink-0 p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <p className="mt-1.5 text-sm text-gray-600 dark:text-gray-400">
                {criticalError.message}
              </p>

              {criticalError.detail && (
                <p className="mt-2 text-xs text-gray-500 dark:text-gray-500 bg-gray-50 dark:bg-gray-800 rounded-lg px-3 py-2 border border-gray-200 dark:border-gray-700">
                  {criticalError.detail}
                </p>
              )}

              <div className="mt-5 flex justify-end">
                <button
                  onClick={dismissCriticalError}
                  className="px-5 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
