// styles
// コンポーネントが参照する CSS 変数の定義。
// 配色を固定した CSS は dist で派生生成するため、ここでは両対応版だけを読む。
// 3 ファイルは同じ変数を同じ :root に定義しており、まとめて読むと後勝ちで
// variables.css だけが効き、前の 2 つは到達しない宣言として残るだけになる
import './styles/variables.css';

// 複数コンポーネントで共有する型
// SizeType は名前が汎用的すぎて利用側の型と衝突するため公開しない。
// サイズはコンポーネント固有の型（ButtonSize など）で表す
export type { HeadingLevel, ZukkiVariantType } from './types';

// components
// compound components のパーツは `CardBody` のような個別名でも公開する。
// Server Component では `Card.Body` が undefined になるため。漏れは verify:dist が検出する
export { Icon, iconNames } from './components/Icon';
export type { IconName, IconProps } from './components/Icon';
export { Button } from './components/Button';
export type { ButtonProps, ButtonSize, ButtonVariant } from './components/Button';
export { Spinner } from './components/Spinner';
export type { SpinnerProps, SpinnerVariant } from './components/Spinner';
export { IconButton } from './components/IconButton';
export type { IconButtonProps, IconButtonSize, IconButtonVariant } from './components/IconButton';
export { Skeleton } from './components/Skeleton';
export type { SkeletonProps, SkeletonShape } from './components/Skeleton';
export { Steps, StepsItem, useStepsContext, useStepsItemNumber } from './components/Steps';
export type {
  StepsContextValue,
  StepsItemProps,
  StepsOrientation,
  StepsProps,
} from './components/Steps';
export { Input } from './components/Input';
export type { InputProps, InputSize } from './components/Input';
export { InputNumber } from './components/InputNumber';
export type { InputNumberProps, InputNumberSize } from './components/InputNumber';
export { TextArea } from './components/TextArea';
export type { TextAreaProps, TextAreaSize } from './components/TextArea';
export { Checkbox } from './components/Checkbox';
export type { CheckboxProps, CheckboxSize } from './components/Checkbox';
export { Radio } from './components/Radio';
export type { RadioProps, RadioSize } from './components/Radio';
export { Switch } from './components/Switch';
export type { SwitchProps, SwitchSize } from './components/Switch';
export { Select } from './components/Select';
export type { SelectProps, SelectSize } from './components/Select';
export {
  FormField,
  FormFieldControl,
  FormFieldErrorText,
  FormFieldHelperText,
  FormFieldLabel,
  useFormFieldContext,
  useFormFieldState,
} from './components/FormField';
export type {
  FormFieldContextValue,
  FormFieldControlProps,
  FormFieldControlState,
  FormFieldErrorTextProps,
  FormFieldHelperTextProps,
  FormFieldLabelProps,
  FormFieldOrientation,
  FormFieldProps,
  FormFieldRequiredMark,
  FormFieldResolvedState,
  FormFieldSize,
} from './components/FormField';
export {
  Card,
  CardAction,
  CardBody,
  CardFooter,
  CardHeader,
  CardImage,
  CardTitle,
  useCardContext,
} from './components/Card';
export type {
  CardActionProps,
  CardBodyProps,
  CardContextValue,
  CardFooterProps,
  CardHeaderProps,
  CardImageProps,
  CardProps,
  CardSize,
  CardTitleProps,
} from './components/Card';
export {
  Dialog,
  DialogBody,
  DialogClose,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  useDialogContext,
} from './components/Dialog';
export type {
  DialogBodyProps,
  DialogCloseProps,
  DialogContextValue,
  DialogFooterProps,
  DialogHeaderProps,
  DialogProps,
  DialogTitleProps,
} from './components/Dialog';
export { Breadcrumb } from './components/Breadcrumb';
export type { BreadcrumbItem, BreadcrumbProps, BreadcrumbVariant } from './components/Breadcrumb';
export { Tooltip } from './components/Tooltip';
export type { TooltipPlacement, TooltipProps } from './components/Tooltip';
export { Tag } from './components/Tag';
export type { TagProps, TagVariant } from './components/Tag';
