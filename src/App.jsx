import React from 'react';
import { Toaster } from 'react-hot-toast';
import { CRMProvider } from './context/CRMContext';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <CRMProvider>
      <AppRouter />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '10px',
            border: '1px solid #E7ECF2',
            background: '#FFFFFF',
            color: '#172B45',
            fontSize: '13px',
            fontWeight: 500,
          },
        }}
      />
    </CRMProvider>
  );
}
