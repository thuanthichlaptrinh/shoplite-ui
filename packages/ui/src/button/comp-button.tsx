import { Button, type ButtonProps } from 'antd';
import type { MouseEvent } from 'react';

/** antd's button. One that is given `loading` sends something, so a double click on it counts once. */
export function CompButton({ onClick, ...props }: ButtonProps) {
  const handleClick = (event: MouseEvent<HTMLElement>) => {
    // The browser counts clicks that follow each other. The second may come before `loading` is drawn.
    if ('loading' in props && event.detail > 1) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return <Button {...props} onClick={handleClick} />;
}
