import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

export default function PageHeading({ title, description }) {
  const heading = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = `${title} | ShiftCare`;
    heading.current?.focus();
  }, [pathname, title]);

  return (
    <div className="mb-7">
      <h1 ref={heading} tabIndex={-1} className="text-3xl font-semibold tracking-tight focus:outline-none">{title}</h1>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}
