import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import App from './App';
import './app.css';
import 'haze-ui/styles.css';
import '@copilotkit/react-core/v2/styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
