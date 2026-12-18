import React from 'react';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { CRMProvider } from './context/CRMContext';
import { ThemeProvider } from './context/ThemeContext';
import AppRouter from './routes/AppRouter';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <CRMProvider>
          <AppRouter />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                borderRadius: '10px',
                border: '1px solid var(--color-edge)',
                background: 'var(--color-surface)',
                color: 'var(--color-ink)',
                fontSize: '13px',
                fontWeight: 500,
              },
            }}
          />
        </CRMProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
