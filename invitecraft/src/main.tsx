import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import './styles/index.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Published pages arrive with their content already in the HTML. The editor and
// the 404 page only carry a placeholder, so they are drawn afresh.
if (root.firstElementChild && root.dataset.placeholder === undefined) hydrateRoot(root, app);
else {
  root.replaceChildren();
  createRoot(root).render(app);
}
