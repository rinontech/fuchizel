/** 検査と配布の対象にするフレームワーク。足すときは、ここに加える。 */
export const frameworks = ['svelte', 'react', 'vue'] as const;

export type Framework = (typeof frameworks)[number];

/** 見本の検査用のページがあるもの。Vueのページを作るとき（T7-4）に、この一覧はなくして`frameworks`に戻す。 */
export const sample_frameworks = ['svelte', 'react'] as const satisfies readonly Framework[];
