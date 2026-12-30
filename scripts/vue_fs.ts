// Vueのコンパイラーが、propsの型を別のファイルから読むための道具。
// TypeScript 7は、コンパイラーがふだん使う読み込みの機能を持たないので、渡す。
import { existsSync, readFileSync } from 'node:fs';

export const vue_fs = { fileExists: existsSync, readFile: (path: string) => readFileSync(path, 'utf8') };
