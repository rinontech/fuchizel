import { ja, ja_development } from './messages/ja.js';

const source_locale = 'ja';
/** 文字列を伸ばして囲み、直書きの取りこぼしと崩れを見つけるためのロケール。開発時だけ使える。 */
const pseudo_locale = 'ja-x-pseudo';
const storage_key = 'fuchizel_locale';

export type Locale = typeof source_locale | typeof pseudo_locale;

// ビルドには開発用の文言が入らない。開発用のキーは、import.meta.env.DEV で囲んだ所だけで引く
const source = (import.meta.env.DEV ? { ...ja, ...ja_development } : ja) as typeof ja & typeof ja_development;
type Messages = typeof source;
type MessageKey = keyof Messages;

/** 原文以外の辞書。訳がないキーは原文で表示する。言語を足すときは、ここと`locales`に加える。 */
const translations: Partial<Record<Locale, Partial<Record<MessageKey, string>>>> = {};
const locales: readonly Locale[] = import.meta.env.DEV ? [source_locale, pseudo_locale] : [source_locale];

/** 文言の中の`{name}`の名前。 */
type Placeholder<Text extends string> = Text extends `${string}{${infer Name}}${infer Rest}` ? Name | Placeholder<Rest> : never;
type Values<Key extends MessageKey> = [Placeholder<Messages[Key]>] extends [never]
	? []
	: [values: Record<Placeholder<Messages[Key]>, string | number>];

export type Translate = <Key extends MessageKey>(key: Key, ...values: Values<Key>) => string;

/** ロケールに合わせて文言を引く関数を作る。数は、そのロケールの書き方に整える。 */
export function create_translate(locale: Locale): Translate {
	const numbers = new Intl.NumberFormat(locale);
	return (key, ...[values]) => {
		const text = (translations[locale]?.[key] ?? source[key]).replace(/\{(\w+)\}/g, (_, name: string) => {
			const value = (values as Record<string, string | number>)[name]!;
			return typeof value === 'number' ? numbers.format(value) : value;
		});
		return import.meta.env.DEV && locale === pseudo_locale ? stretch(text) : text;
	};
}

function stretch(text: string): string {
	return `［${text}${'〜'.repeat(Math.ceil([...text].length * 0.35))}］`;
}

/** 前に選んだロケール、ブラウザーの言語、原文の順に決める。ブラウザーの中だけで呼ぶ。 */
export function detect_locale(): Locale {
	const stored = read_stored();
	const chosen = locales.find((locale) => locale === stored);
	if (chosen) return chosen;
	for (const language of navigator.languages) {
		const match = locales.find((locale) => language === locale || language.startsWith(`${locale}-`));
		if (match) return match;
	}
	return source_locale;
}

/** 選んだロケールを、次に開いたときのために残す。 */
export function store_locale(locale: Locale): void {
	try {
		localStorage.setItem(storage_key, locale);
	} catch {
		// 保存が禁止されていても、表示の切り替えは続ける
	}
}

function read_stored(): string | null {
	try {
		return localStorage.getItem(storage_key);
	} catch {
		return null;
	}
}

/** 原文と疑似ロケールを入れ替える。 */
export function toggle_pseudo(locale: Locale): Locale {
	return locale === pseudo_locale ? source_locale : pseudo_locale;
}
