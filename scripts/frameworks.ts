/** `dist/`に入れて配るフレームワーク。足すときは、ここに加える。 */
export const packaged = ['svelte', 'react', 'vue', 'astro'] as const;

/** 検査の対象。Hugoは、リポジトリそのものがモジュールになるので、`dist/`には入れない。 */
export const frameworks = [...packaged, 'hugo'] as const;

export type PackagedFramework = (typeof packaged)[number];
export type Framework = (typeof frameworks)[number];
