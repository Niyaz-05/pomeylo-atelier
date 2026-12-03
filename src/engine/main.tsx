import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import lesson from '@lesson';
import { App } from './App';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App lesson={lesson} />
  </StrictMode>,
);
