import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';

import '@/styles/variables.css';

import { Switch } from './Switch';

const getParts = () => {
  const track = screen.getByRole('switch').nextElementSibling;
  const thumb = track?.firstElementChild;
  if (!track || !thumb) {
    throw new Error('track / thumb not found');
  }

  return { track, thumb };
};

const backgroundOf = (element: Element) => getComputedStyle(element).backgroundColor;

// 背景色は transition で変わるため、落ち着くまで待ってから比べる
const expectVisibleThumb = () =>
  expect
    .poll(() => {
      const { track, thumb } = getParts();
      const settled = [track, thumb].every((element) => element.getAnimations().length === 0);

      return settled && backgroundOf(track) !== backgroundOf(thumb);
    })
    .toBe(true);

describe('Switch（forced-colors）', () => {
  afterEach(cleanup);

  it('強制配色で動いている', () => {
    expect(matchMedia('(forced-colors: active)').matches).toBe(true);
  });

  it.each([
    ['オフ', {}],
    ['オン', { defaultChecked: true }],
    ['無効のオフ', { disabled: true }],
    ['無効のオン', { disabled: true, defaultChecked: true }],
  ])('%sのとき、つまみがトラックから見分けられる', async (_, props) => {
    render(<Switch {...props}>通知</Switch>);

    await expectVisibleThumb();
  });

  it('クリックでオンにした直後（ホバー中）も、つまみと塗りが消えない', async () => {
    render(<Switch>通知</Switch>);
    await userEvent.unhover(document.body);
    const offTrack = backgroundOf(getParts().track);

    await userEvent.click(screen.getByRole('switch'));

    expect(screen.getByRole('switch').matches(':checked:hover')).toBe(true);
    await expectVisibleThumb();
    expect(backgroundOf(getParts().track)).not.toBe(offTrack);
  });
});
