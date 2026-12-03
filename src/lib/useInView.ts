import { useEffect, useRef, useState } from 'react';

interface UseInViewOptions {
  once?: boolean;
  rootMargin?: string;
}

export function useInView<T extends HTMLElement>({
  once = true,
  rootMargin = '0px 0px -8% 0px',
}: UseInViewOptions = {}) {
  const ref = useRef<T>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setIsInView(true);
      if (once) observer.unobserve(entry.target);
    }, { rootMargin, threshold: 0.1 });

    observer.observe(element);
    return () => observer.disconnect();
  }, [once, rootMargin]);

  return { ref, isInView };
}
