import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './styles/app.css';

// Exercise 0.1: React 19 Modern Hydration Root (eliminates legacy ReactDOM.render)
const container = document.getElementById('root');
if (!container) {
  throw new Error('Root container #root missing in index.html');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
