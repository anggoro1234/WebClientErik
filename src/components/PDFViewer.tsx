import React, { useEffect, useRef, useState } from 'react';

interface PDFViewerProps {
  pdfUrl: string;
  title: string;
  accentFrom: string;
  accentTo: string;
}

type PdfJs = typeof import('pdfjs-dist');

let pdfjsPromise: Promise<PdfJs> | null = null;

/** pdf.js dimuat sekali saja dan hanya saat ada kartu PDF yang benar-benar dibutuhkan. */
const loadPdfJs = () => {
  if (!pdfjsPromise) {
    pdfjsPromise = Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
    ]).then(([lib, worker]) => {
      lib.GlobalWorkerOptions.workerSrc = worker.default;
      return lib;
    });
  }
  return pdfjsPromise;
};

/*
 * Pratinjau PDF berupa gambar (halaman 1 digambar ke canvas), bukan <embed>.
 * <embed> PDF di banyak kartu sekaligus itu berat, dan menelan roda mouse
 * sehingga scroll halaman macet saat kursor berada di atas kartu.
 * Canvas hanya digambar ketika kartu mendekati layar.
 */
export const PDFViewer: React.FC<PDFViewerProps> = ({ pdfUrl, title, accentFrom, accentTo }) => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [near, setNear] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: '300px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    let cancelled = false;
    let task: { destroy: () => Promise<void> } | null = null;

    (async () => {
      try {
        const pdfjs = await loadPdfJs();
        const loadingTask = pdfjs.getDocument({ url: pdfUrl });
        task = loadingTask;
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);
        if (cancelled) return;

        const canvas = canvasRef.current;
        const wrap = wrapRef.current;
        if (!canvas || !wrap) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const base = page.getViewport({ scale: 1 });
        const scale = (Math.max(wrap.clientWidth, 320) * dpr) / base.width;
        const viewport = page.getViewport({ scale });
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);

        await page.render({ canvas, viewport }).promise;
        if (!cancelled) setLoading(false);
      } catch {
        if (!cancelled) {
          setLoading(false);
          setError(true);
        }
      }
    })();

    return () => {
      cancelled = true;
      void task?.destroy();
    };
  }, [near, pdfUrl]);

  return (
    <div
      ref={wrapRef}
      className="relative aspect-[4/3] w-full overflow-hidden border-b border-[var(--color-border)] bg-[var(--color-bg-secondary)]"
    >
      {loading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)]">
          <div className="text-center">
            <div
              className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-[var(--color-border)]"
              style={{ borderTopColor: accentFrom }}
            />
            <p className="text-sm text-[var(--color-text-muted)]">Loading certificate...</p>
          </div>
        </div>
      )}

      {error ? (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[var(--color-bg-primary)] to-[var(--color-bg-secondary)] p-8">
          <div className="text-center">
            <div
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full"
              style={{ background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})` }}
            >
              <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-[var(--color-text-primary)]">PDF Certificate</p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]">Click "View Details" to open</p>
          </div>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Preview of ${title}`}
          className={`h-full w-full bg-[var(--color-bg-card)] object-contain object-top transition-opacity duration-500 ${
            loading ? 'opacity-0' : 'opacity-100'
          }`}
        />
      )}
    </div>
  );
};
