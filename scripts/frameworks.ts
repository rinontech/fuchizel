/** 検査と配布の対象にするフレームワーク。足すときは、ここに加える。 */
export const frameworks = ['svelte', 'react', 'vue', 'astro'] as const;

export type Framework = (typeof frameworks)[number];
