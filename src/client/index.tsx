import { createRoot } from 'react-dom/client';
import { App } from './App';
import { I18nProvider } from './context/I18nContext';
import './styles/main.scss';

function getRootElement(): HTMLElement {
  const rootElement = document.getElementById('root');

  if (!rootElement) {
    throw new Error(
      'Root element not found. Make sure there is a <div id="root"></div> in your HTML.'
    );
  }

  return rootElement;
}

function main(): void {
  const rootElement = getRootElement();
  const root = createRoot(rootElement);

  root.render(
    <I18nProvider>
      <App />
    </I18nProvider>
  );
}

main();
