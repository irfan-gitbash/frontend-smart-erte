import React, { useEffect, useRef, useState } from "react";
import SectionSkeleton from "./Skeleton";

export default function LazySection({ children, minHeight = 420 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className="relative w-full">
      {visible ? children : <SectionSkeleton height={minHeight} />}
    </section>
  );
}
