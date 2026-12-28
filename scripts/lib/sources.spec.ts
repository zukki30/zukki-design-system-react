import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { partExportName, readComponentNames, readCompoundParts, readIconNames } from './sources';

// 実際の src/components を読ませると、期待値としてコンポーネントの一覧を手で持つことになる。
// 読み取りの規則だけを確かめたいので、一時ディレクトリに最小のソースを置いて読ませる
let componentsDir: string;

const write = (path: string, source: string) => {
  const file = join(componentsDir, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, source);
};

beforeEach(() => {
  componentsDir = mkdtempSync(join(tmpdir(), 'sources-spec-'));
});

afterEach(() => {
  rmSync(componentsDir, { recursive: true, force: true });
});

describe('readComponentNames', () => {
  it('直下のディレクトリ名だけを昇順で返す', () => {
    write('Tag/Tag.tsx', '');
    write('Button/Button.tsx', '');
    write('Button/hooks/useButton.ts', '');
    write('README.md', '');

    expect(readComponentNames(componentsDir)).toEqual(['Button', 'Tag']);
  });
});

describe('readIconNames', () => {
  it('iconNames の値を定義順で返す', () => {
    write(
      'Icon/types.ts',
      "export const other = ['x'] as const;\nexport const iconNames = [\n  'home',\n  'close',\n] as const;\n"
    );

    expect(readIconNames(componentsDir)).toEqual(['home', 'close']);
  });

  it('iconNames の定義が無いときは例外を投げる', () => {
    write('Icon/types.ts', "export const icons = ['home'] as const;\n");

    expect(() => readIconNames(componentsDir)).toThrow('iconNames を読めません');
  });

  it('iconNames が空のときは例外を投げる', () => {
    write('Icon/types.ts', 'export const iconNames = [] as const;\n');

    expect(() => readIconNames(componentsDir)).toThrow('iconNames が空です');
  });
});

describe('readCompoundParts', () => {
  it('ルートへの代入からパーツを出現順で返す', () => {
    write('Card/Card.tsx', 'Card.Header = CardHeader;\nCard.Body = CardBody;\n');
    write('Steps/Steps.tsx', 'Steps.Item = StepsItem;\n');

    expect([...readCompoundParts(componentsDir)]).toEqual([
      ['Card', ['Header', 'Body']],
      ['Steps', ['Item']],
    ]);
  });

  it('パーツを持たないコンポーネントは含めない', () => {
    write('Button/Button.tsx', 'export const Button = () => null;\n');

    expect(readCompoundParts(componentsDir).size).toBe(0);
  });

  it('パーツの代入ではない行は拾わない', () => {
    write(
      'Card/Card.tsx',
      [
        '// Card.Commented = CardCommented;',
        '  Card.Indented = CardIndented;',
        "Card.displayName = 'Card';",
        'Other.Body = OtherBody;',
        'Card.Body = CardBody;',
      ].join('\n')
    );

    expect(readCompoundParts(componentsDir).get('Card')).toEqual(['Body']);
  });

  it('実装ファイルが無いときは例外を投げる', () => {
    write('Card/index.ts', '');

    expect(() => readCompoundParts(componentsDir)).toThrow('Card の実装ファイル（Card.tsx）');
  });
});

describe('partExportName', () => {
  it('ルート名とパーツ名をつなげる', () => {
    expect(partExportName('Card', 'Body')).toBe('CardBody');
  });
});
