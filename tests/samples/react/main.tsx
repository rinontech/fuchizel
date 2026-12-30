// サーバーで書き出したHTMLを、ブラウザーで引き継ぐ。食い違いは警告かエラーになり、検査が失敗する。
import { hydrateRoot } from 'react-dom/client';
import '../samples.css';
import type { PageName } from '../samples.js';
import { Page } from './Page.js';

hydrateRoot(document.getElementById('app')!, <Page page={document.documentElement.dataset.page as PageName} />);
