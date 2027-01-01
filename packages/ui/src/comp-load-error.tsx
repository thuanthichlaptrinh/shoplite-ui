import { Button, Result } from 'antd';

type CompLoadErrorProps = { title: string; retryLabel: string; onRetry: () => void };

export function CompLoadError({ title, retryLabel, onRetry }: CompLoadErrorProps) {
  return <Result status="warning" title={title} extra={<Button onClick={onRetry}>{retryLabel}</Button>} />;
}
