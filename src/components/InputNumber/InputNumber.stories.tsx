import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { InputNumber } from './InputNumber';

/** WCAG 2.2 SC 2.5.8 Target Size (Minimum) の下限 */
const MIN_TARGET_SIZE = 24;

/**
 * スピンボタンの実寸が 2.5.8 を満たすことを確かめる。
 *
 * axe-core は target size を検査しないため、ここで測る。
 * jsdom はレイアウトしないので、ブラウザで動く test:a11y 側でしか確認できない
 */
const expectSpinButtonTargetSize = async (canvasElement: HTMLElement) => {
  const canvas = within(canvasElement);

  for (const label of ['減らす', '増やす']) {
    const { width, height } = canvas.getByLabelText(label).getBoundingClientRect();

    await expect(width).toBeGreaterThanOrEqual(MIN_TARGET_SIZE);
    await expect(height).toBeGreaterThanOrEqual(MIN_TARGET_SIZE);
  }
};

const meta = {
  title: 'Components/InputNumber',
  component: InputNumber,
  tags: ['autodocs'],
  args: {
    placeholder: '0',
  },
  render: (args) => {
    const groupStyle = {
      display: 'flex',
      flexDirection: 'column' as const,
      gap: '8px',
    };

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={groupStyle}>
          <h4>Default</h4>
          <InputNumber {...args} />
        </div>

        <div style={groupStyle}>
          <h4>Default value</h4>
          <InputNumber {...args} defaultValue={1000000000} />
        </div>

        <div style={groupStyle}>
          <h4>Disabled</h4>
          <InputNumber {...args} disabled defaultValue={100} />
        </div>

        <div style={groupStyle}>
          <h4>Error</h4>
          <InputNumber {...args} error defaultValue={186} />
        </div>

        <div style={groupStyle}>
          <h4>With min / max / step</h4>
          <InputNumber {...args} defaultValue={0} min={0} max={10} step={2} />
        </div>
      </div>
    );
  },
} satisfies Meta<typeof InputNumber>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => <InputNumber {...args} />,
  play: ({ canvasElement }) => expectSpinButtonTargetSize(canvasElement),
};

export const DefaultValue: Story = {
  args: {
    defaultValue: 1000000000,
  },
  render: (args) => <InputNumber {...args} />,
};

export const Disabled: Story = {
  args: {
    disabled: true,
    defaultValue: 100,
  },
  render: (args) => <InputNumber {...args} />,
};

export const Error: Story = {
  args: {
    error: true,
    defaultValue: 186,
  },
  render: (args) => <InputNumber {...args} />,
};

export const SizeSm: Story = {
  args: {
    size: 'sm',
    defaultValue: 186,
  },
  render: (args) => <InputNumber {...args} />,
  play: ({ canvasElement }) => expectSpinButtonTargetSize(canvasElement),
};

const NARROW_WIDTH = 120;

/**
 * 狭い親に置いたとき。はみ出さず、スピンボタンも端で切れないことを確かめる
 */
export const NarrowContainer: Story = {
  args: {
    defaultValue: 186,
  },
  render: (args) => (
    <div style={{ display: 'grid', gap: '8px' }}>
      {(['md', 'sm'] as const).map((size) => (
        <div key={size} data-testid={size} style={{ width: NARROW_WIDTH }}>
          <InputNumber {...args} size={size} aria-label={size} />
        </div>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    for (const size of ['md', 'sm']) {
      const container = canvas.getByTestId(size);
      const root = container.firstElementChild as HTMLElement;
      const increment = within(container).getByLabelText('増やす');

      await expect(root.getBoundingClientRect().width).toBeLessThanOrEqual(NARROW_WIDTH);
      // ルートは overflow: hidden なので、収まっていないと切れて見えなくなる
      await expect(increment.getBoundingClientRect().right).toBeLessThanOrEqual(
        root.getBoundingClientRect().right
      );
      await expectSpinButtonTargetSize(container);
    }
  },
};
