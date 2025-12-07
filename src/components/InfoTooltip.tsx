import { useState } from 'react';
import { Info } from 'lucide-react';

interface Props {
  message: string;
}

export function InfoTooltip({ message }: Props) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setShowModal(true)}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-gov-primary text-white hover:bg-gov-primary-dark focus:outline-none focus:ring-2 focus:ring-gov-primary ml-1.5"
        aria-label="Więcej informacji"
      >
        <Info className="w-3 h-3" />
      </button>

      {showModal && (
        <div className="fixed inset-0 backdrop-blur-sm bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div className="bg-white border-2 border-govBorder max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="border-b-2 border-govBorder px-6 py-4 bg-govBgSection flex items-center justify-between">
              <h3 className="text-base font-semibold text-govText">Informacja</h3>
              <button 
                onClick={() => setShowModal(false)}
                className="text-govMuted hover:text-govText focus:outline-none"
                aria-label="Zamknij"
              >
                ✕
              </button>
            </div>
            <div className="px-6 py-6">
              <p className="text-sm text-govText">{message}</p>
            </div>
            <div className="border-t border-govBorder px-6 py-4 bg-govBgSection flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-6 py-2 bg-gov-primary text-white font-semibold hover:bg-gov-primary-dark focus:outline-none focus:ring-2 focus:ring-gov-primary"
              >
                Zamknij
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}