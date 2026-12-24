import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import "./PageTransition.css";

export default function PageTransition({ children }) {
  const location = useLocation();
  const [show, setShow] = useState(false);

  useEffect(() => {
    setShow(true);
    const t = setTimeout(() => setShow(false), 420);
    return () => clearTimeout(t);
  }, [location.pathname]);

  return (
    <>
      {children}
      {show && (
        <div className="pt-overlay" aria-hidden="true">
          <div className="pt-spinner" />
          <span className="pt-label">SinLink</span>
        </div>
      )}
    </>
  );
}
