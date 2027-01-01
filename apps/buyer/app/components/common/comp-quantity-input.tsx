import { CompButton } from '@repo/ui';
import { Minus, Plus } from 'lucide-react';
import { InputNumber, Space } from 'antd';
import { translate } from '@/locales/translate';

type CompQuantityInputProps = {
  value: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
};

export function CompQuantityInput({ value, max, disabled, onChange }: CompQuantityInputProps) {
  return (
    <Space.Compact>
      <CompButton
        icon={<Minus className="size-4" />}
        aria-label={translate('product', 'decrease')}
        disabled={disabled || value <= 1}
        onClick={() => onChange(value - 1)}
      />
      <InputNumber
        className="w-14!"
        controls={false}
        min={1}
        max={Math.max(max, 1)}
        precision={0}
        value={value}
        disabled={disabled}
        aria-label={translate('product', 'quantity')}
        onChange={(next) => onChange(next ?? 1)}
      />
      <CompButton
        icon={<Plus className="size-4" />}
        aria-label={translate('product', 'increase')}
        disabled={disabled || value >= max}
        onClick={() => onChange(value + 1)}
      />
    </Space.Compact>
  );
}
