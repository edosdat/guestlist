"use client";

import { useEffect, useRef, useState } from "react";

type State = { kind: "loading" } | { kind: "ready"; pages: number } | { kind: "error" };

/**
 * Affiche un PDF page par page (pdf.js), y compris sur Android où le navigateur
 * ne sait pas afficher un PDF dans la page. pdf.js n'est chargé qu'à l'ouverture.
 */
export function PdfPreview({ url, title }: { url: string; title: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    let cancelled = false;
    const box = boxRef.current;
    if (!box) return;
    box.replaceChildren();
    setState({ kind: "loading" });

    (async () => {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      const doc = await pdfjs.getDocument({ url }).promise;
      if (cancelled) return;
      setState({ kind: "ready", pages: doc.numPages });

      const width = box.clientWidth || 800;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      for (let n = 1; n <= doc.numPages; n++) {
        const page = await doc.getPage(n);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: (width / base.width) * ratio });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.className = "block h-auto w-full bg-white";
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", `${title}, page ${n} sur ${doc.numPages}`);
        box.appendChild(canvas);
        await page.render({ canvasContext: canvas.getContext("2d")!, viewport }).promise;
      }
      doc.destroy();
    })().catch(() => {
      if (!cancelled) setState({ kind: "error" });
    });

    return () => {
      cancelled = true;
    };
  }, [url, title]);

  return (
    <div className="bg-white">
      {state.kind === "loading" ? <p className="px-5 py-10 text-center text-ink/70">On sort la partition du classeur…</p> : null}
      {state.kind === "error" ? (
        <p className="px-5 py-10 text-center text-ink">
          L&apos;aperçu n&apos;a pas pu s&apos;afficher. Utilisez « Ouvrir en plein écran » ou téléchargez la partition.
        </p>
      ) : null}
      <div ref={boxRef} className="flex flex-col gap-2 bg-ink-3/20" />
    </div>
  );
}
