import { mount } from 'svelte';
import './fonts.js';
// 読み込む順番：Carbon、Fuchizel、差し替え
import 'carbon-components-svelte/css/all.css';
import '../../src/css/index.css';
import '../../src/css/base.css';
import '../../src/css/carbon_theme.css';
import Components from './Components.svelte';

mount(Components, { target: document.getElementById('app')! });
