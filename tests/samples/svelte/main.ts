import { mount } from 'svelte';
import '../samples.css';
import type { PageName } from '../samples.js';
import Page from './Page.svelte';

mount(Page, { target: document.getElementById('app')!, props: { page: document.documentElement.dataset.page as PageName } });
