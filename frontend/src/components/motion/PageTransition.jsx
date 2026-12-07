import { animate, createScope } from 'animejs';
import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

export function PageTransition({ transitionKey, children }) {
  const containerRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (reducedMotion || !containerRef.current) {
      return undefined;
    }

    const scope = createScope({ root: containerRef }).add(() => {
      animate(containerRef.current, {
        opacity: [0, 1],
        translateY: [6, 0],
        duration: 220,
        ease: 'outQuad',
      });
    });

    return () => scope.revert();
  }, [transitionKey, reducedMotion]);

  return (
    <div ref={containerRef} className="w-full">
      {children}
    </div>
  );
}
