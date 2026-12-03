import type { HTMLAttributes, ReactNode } from 'react';
import { useInView } from '../lib/useInView';

interface PublicRevealProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  delay?: number;
}

export function PublicReveal({ children, className = '', delay = 0, style, ...props }: PublicRevealProps) {
  const { ref, isInView } = useInView<HTMLDivElement>({ once: true });

  return (
    <div
      {...props}
      ref={ref}
      style={{ ...style, transitionDelay: isInView ? `${delay}ms` : undefined }}
      className={`transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none motion-reduce:animate-none motion-reduce:opacity-100 ${isInView ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'} ${className}`.trim()}
    >
      {children}
    </div>
  );
}
