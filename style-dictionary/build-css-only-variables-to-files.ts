import { buildTokens } from './utils';

const FILE_NAMES = ['light', 'dark'] as const;

for (const fileName of FILE_NAMES) {
  buildTokens(fileName).catch((error: unknown) => {
    console.error(error);
    // 失敗しても 0 で終わると、CSS が消えたまま成功したように見える
    process.exitCode = 1;
  });
}
