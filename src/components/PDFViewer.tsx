import React, { useState } from 'react';

interface PDFViewerProps {
  pdfUrl: string;
  title: string;
  accentFrom: string;
  accentTo: string;
}

export const PDFViewer: React.FC<PDFViewerProps> = ({ pdfUrl, title, accentFrom, accentTo }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden bg-white border border-slate-200">
      {loading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
          <div className="text-center">
            <div 
              className="mx-auto mb-3 h-12 w-12 animate-spin rounded-full border-4 border-slate-200"
              style={{
                borderTopColor: accentFrom
              }}
            />
            <p className="text-sm text-slate-500">Loading certificate...</p>
          </div>
        </div>
      )}
      
      {error ? (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 p-8">
          <div className="text-center">
            <div 
              className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full"
              style={{
                background: `linear-gradient(135deg, ${accentFrom}, ${accentTo})`
              }}
            >
              <svg className="h-8 w-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-sm font-medium text-slate-600">PDF Certificate</p>
            <p className="mt-1 text-xs text-slate-400">Click "View Details" to open</p>
          </div>
        </div>
      ) : (
        <embed
          src={`${pdfUrl}#view=FitH&toolbar=0&navpanes=0`}
          type="application/pdf"
          className="h-full w-full"
          title={title}
          onLoad={() => setLoading(false)}
          onError={() => {
            setLoading(false);
            setError(true);
          }}
        />
      )}
    </div>
  );
};
