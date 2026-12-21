"use client";

import { useEffect, useState } from "react";
import CountUp from "react-countup";

export function ReactCountUpWrapper({ value }: { value: number }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Render the plain value during SSR / before hydration so the server
  // and client markup match; animate only once mounted on the client.
  if (!mounted) {
    return <span>{value}</span>;
  }

  return <CountUp end={value} duration={0.5} decimals={0} />;
}

export default ReactCountUpWrapper;
