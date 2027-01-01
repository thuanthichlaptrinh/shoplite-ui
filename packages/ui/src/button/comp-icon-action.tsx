import { Tooltip, type ButtonProps } from 'antd';
import type { LucideIcon } from 'lucide-react';
import { CompButton } from './comp-button';

type CompIconActionProps = Pick<ButtonProps, 'danger' | 'disabled' | 'loading' | 'onClick'> & {
  icon: LucideIcon;
  /** Shown on hover. */
  label: string;
  /** What the action applies to. Read out after the label, since every row has the same buttons. */
  target: string;
};

/** One action of a table row. */
export function CompIconAction({ icon: Icon, label, target, ...button }: CompIconActionProps) {
  return (
    <Tooltip title={label}>
      <CompButton type="text" aria-label={`${label} ${target}`} icon={<Icon className="size-4" />} {...button} />
    </Tooltip>
  );
}
