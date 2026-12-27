import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { userEvent } from 'vitest/browser';

import '@/styles/variables.css';

import { Radio } from './Radio';

// ドットが描かれていて、かつ箱の塗りと違う色であること
const isDotVisible = () => {
  const box = screen.getByRole('radio').nextElementSibling;
  const dot = box?.firstElementChild;
  if (!box || !dot) {
    throw new Error('box / dot not found');
  }
  const dotStyle = getComputedStyle(dot);

  return (
    dotStyle.opacity === '1' && dotStyle.backgroundColor !== getComputedStyle(box).backgroundColor
  );
};

describe('Radio（forced-colors）', () => {
  afterEach(cleanup);

  it.each([
    ['選択', { defaultChecked: true }, true],
    ['未選択', {}, false],
    ['無効の選択', { defaultChecked: true, disabled: true }, true],
  ])('%sのとき、ドットの表示が選択状態と一致する', async (_, props, visible) => {
    render(<Radio {...props}>項目</Radio>);

    await expect.poll(isDotVisible).toBe(visible);
  });

  it('選択してホバー中でも、ドットが見える', async () => {
    render(<Radio>項目</Radio>);

    await userEvent.click(screen.getByRole('radio'));

    await expect.poll(isDotVisible).toBe(true);
  });
});
