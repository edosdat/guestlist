"use client";

import { useEffect, useState } from "react";

/** Adresse demandée, lue dans le navigateur (la page 404 est pré-générée sans elle). */
export function RequestedPath() {
  const [path, setPath] = useState("cette page");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- valeur connue seulement côté navigateur
    setPath(decodeURIComponent(window.location.pathname));
  }, []);
  return <>{path}</>;
}
