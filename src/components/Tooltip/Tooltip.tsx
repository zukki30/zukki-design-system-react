import { clsx } from 'clsx';
import {
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
  Fragment,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';

import styles from './Tooltip.module.css';

/**
 * CSS カスタム識別子に使えない文字。
 * レンダーごとに生成しないようモジュールスコープへ置く（`replace` は lastIndex を持ち越さない）
 */
const INVALID_CUSTOM_IDENT_CHARS = /[^a-zA-Z0-9_-]/g;

/**
 * 吹き出しの表示位置
 */
export type TooltipPlacement =
  'top' | 'topLeft' | 'topRight' | 'bottom' | 'bottomLeft' | 'bottomRight' | 'left' | 'right';

export type TooltipProps = {
  /**
   * 吹き出しに表示する内容
   */
  content: ReactNode;
  /**
   * 吹き出しの表示位置
   * @default 'top'
   */
  placement?: TooltipPlacement;
  /**
   * 吹き出しを常に表示する（未指定時はホバー・フォーカスで表示）
   */
  open?: boolean;
  /**
   * ツールチップを付与する対象要素。
   *
   * 説明として読み上げられるよう `aria-describedby` を渡すため、単一の要素を置く。
   * 自作コンポーネントを置くときは、受け取った `aria-describedby` を DOM 要素まで渡すこと
   */
  children: ReactNode;
} & Omit<ComponentPropsWithRef<'span'>, 'content'>;

export const Tooltip = ({
  content,
  placement = 'top',
  open,
  children,
  className,
  style,
  ...props
}: TooltipProps) => {
  const rawId = useId();
  // useId が返す文字列には CSS カスタム識別子として使えない文字（`:` など）が含まれるため除去する
  const anchorName = `--tooltip-anchor-${rawId.replace(INVALID_CUSTOM_IDENT_CHARS, '')}`;

  const popupRef = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  // open が指定されていれば常に表示、未指定ならホバー・フォーカスで表示する
  const visible = open === true || ((hovered || focused) && !dismissed);

  useEffect(() => {
    const el = popupRef.current;
    // Popover API 非対応環境（テスト用 jsdom など）では何もしない
    if (!el || typeof el.showPopover !== 'function') {
      return;
    }

    try {
      if (visible) {
        el.showPopover();
      } else {
        el.hidePopover();
      }
    } catch {
      // すでに表示／非表示状態のときに呼ぶと例外になるため握りつぶす
    }
  }, [visible]);

  // Escape で消せるようにする（WCAG 1.4.13）。ホバーだけのときはフォーカスが
  // ターゲットに無くキーイベントが届かないため、document で受ける
  useEffect(() => {
    if (!visible || open === true) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDismissed(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [visible, open]);

  // 外側の span に付けても支援技術はターゲットの説明として扱わないため、ターゲット自身へ渡す
  const canDescribe =
    isValidElement<{ 'aria-describedby'?: string }>(children) && children.type !== Fragment;
  const trigger = canDescribe
    ? cloneElement(children, {
        'aria-describedby': clsx(children.props['aria-describedby'], rawId),
      })
    : children;

  return (
    <span
      className={clsx(styles.tooltip, className)}
      style={{ ...style, anchorName } as CSSProperties}
      data-open={open}
      onMouseEnter={() => {
        setDismissed(false);
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => {
        setDismissed(false);
        setFocused(true);
      }}
      onBlur={() => setFocused(false)}
      {...props}
    >
      {trigger}

      <span
        ref={popupRef}
        popover="manual"
        className={styles.tooltip__popup}
        role="tooltip"
        id={rawId}
        data-placement={placement}
        style={{ positionAnchor: anchorName } as CSSProperties}
      >
        {content}
        <span className={styles.tooltip__arrow} aria-hidden="true" />
      </span>
    </span>
  );
};
