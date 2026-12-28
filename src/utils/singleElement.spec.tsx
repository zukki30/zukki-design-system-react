import { act, render, screen } from '@testing-library/react';
import { Suspense, lazy, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import { singleElement } from './singleElement';

describe('singleElement', () => {
  it('単一の要素を返す', () => {
    const element = singleElement<{ id: string }>(<input id="own-id" />);

    expect(element?.type).toBe('input');
    expect(element?.props.id).toBe('own-id');
  });

  it.each<[string, ReactNode]>([
    ['undefined', undefined],
    ['null', null],
    ['false', false],
    ['テキスト', 'テキスト'],
    ['Fragment', <></>],
    ['複数の要素', [<i key="a" />, <i key="b" />]],
    ['false と要素', [false, <i key="a" />]],
  ])('%s のときは undefined を返す', (_, children) => {
    expect(singleElement(children)).toBeUndefined();
  });

  it('lazy で包まれた要素を解決して返す', async () => {
    const lazyElement = lazy(() =>
      Promise.resolve({ default: (<input />) as never })
    ) as unknown as ReactNode;
    const Probe = () => <p>{String(singleElement(lazyElement)?.type)}</p>;

    await act(async () => {
      render(
        <Suspense>
          <Probe />
        </Suspense>
      );
    });

    expect(screen.getByText('input')).toBeInTheDocument();
  });
});
