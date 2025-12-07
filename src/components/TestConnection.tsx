import { useState } from 'react';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { healthCheck } from '../utils/api';

export function TestConnection() {
  const [status, setStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const testConnection = async () => {
    setStatus('testing');
    setMessage('');
    
    try {
      const result = await healthCheck();
      if (result.status === 'ok') {
        setStatus('success');
        setMessage('✅ Backend połączony poprawnie! System FINDX jest gotowy.');
      } else {
        setStatus('error');
        setMessage('❌ Backend odpowiedział, ale status nieprawidłowy');
      }
    } catch (error: any) {
      setStatus('error');
      setMessage(`❌ Błąd połączenia: ${error.message}`);
    }
  };

  if (status === 'idle') {
    return (
      <button
        onClick={testConnection}
        className="fixed bottom-4 right-4 bg-gray-900 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-gray-800 text-sm"
      >
        Test API Connection
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 bg-white border-2 border-gray-200 rounded-lg shadow-lg p-4 max-w-sm">
      <div className="flex items-start gap-3">
        {status === 'testing' && <Loader2 className="w-5 h-5 text-blue-600 animate-spin mt-0.5" />}
        {status === 'success' && <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />}
        {status === 'error' && <XCircle className="w-5 h-5 text-red-600 mt-0.5" />}
        
        <div className="flex-1">
          <p className="text-sm text-gray-900">{message}</p>
          <button
            onClick={() => setStatus('idle')}
            className="text-xs text-gray-500 hover:text-gray-700 mt-2"
          >
            Zamknij
          </button>
        </div>
      </div>
    </div>
  );
}
