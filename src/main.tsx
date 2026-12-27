import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ASSETS } from './data/mediaPaths';
import App from './App';

// Modular stylesheets in exact original visual cascade order
import './styles/base.css';
import './styles/sections.css';
import './styles/bookshelf.css';
import './styles/game-projects.css';
import './styles/nocturne-theme.css';
import './styles/case-skins.css';
import './styles/companion.css';

// Resolve public asset URLs relative to document.baseURI so CSS custom properties work in dev & sub-path builds
const resolveAsset = (rel: string) => new URL(rel, document.baseURI).href;
const rootStyle = document.documentElement.style;
rootStyle.setProperty('--ocean', `url("${resolveAsset(ASSETS.ocean)}")`);
rootStyle.setProperty('--rose', `url("${resolveAsset(ASSETS.rose)}")`);
rootStyle.setProperty('--study0', `url("${resolveAsset(ASSETS.studies.study0)}")`);
rootStyle.setProperty('--study1', `url("${resolveAsset(ASSETS.studies.study1)}")`);
rootStyle.setProperty('--study2', `url("${resolveAsset(ASSETS.studies.study2)}")`);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
