// 型で防ぐ間違った使い方。型の検査を通る（エラーにならない）と、`@ts-expect-error`の行が失敗になる。
import type { ComponentProps } from 'astro/types';
import type { OutlineSection, TextInput } from '../../../src/astro/index.js';

declare const error: string | undefined;

// @ts-expect-error levelは必須
export const level_missing: ComponentProps<typeof OutlineSection> = { title: 'title' };
// @ts-expect-error 4段目はない
export const level_4: ComponentProps<typeof OutlineSection> = { title: 'title', level: 4 };
// @ts-expect-error errorを渡すときは、idが必須
export const error_without_id: ComponentProps<typeof TextInput> = { label: 'label', error: 'error' };
// @ts-expect-error errorがあるかもしれないときも、idが必須
export const error_maybe_without_id: ComponentProps<typeof TextInput> = { label: 'label', error };
export const error_maybe_with_id: ComponentProps<typeof TextInput> = { label: 'label', id: 'id', error };
