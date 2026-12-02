import { useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

// Venster met het ISO 27001-certificaat, verhuisd uit client/src/pages/Contact.tsx zodat www en
// de nieuwe site hetzelfde venster gebruiken. Inhoud en gedrag ongewijzigd.

// Use local worker served from public directory to avoid CSP issues
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

const ISO_CERT_URL = "/documents/iso-27001-certificate.pdf";

// ISO Certificate Modal
export default function IsoCertModal({ onClose }: { onClose: () => void }) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ec-navy/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative bg-white border border-ec-line-3 rounded-xl shadow-2xl w-[90vw] max-w-3xl flex flex-col overflow-hidden"
        style={{ maxHeight: '90vh' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-ec-line flex-shrink-0">
          <h2 className="text-base font-semibold text-ec-navy">ISO 27001 Certificaat, Eclectik B.V.</h2>
          <button
            onClick={onClose}
            className="text-ec-body hover:text-ec-navy transition-colors text-2xl leading-none ml-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ec-navy"
            aria-label="Sluiten"
          >
            ×
          </button>
        </div>
        {/* PDF Viewer */}
        <div className="flex-1 overflow-y-auto flex flex-col items-center py-4 px-4 bg-ec-surface">
          <Document
            file={ISO_CERT_URL}
            onLoadSuccess={({ numPages }) => setNumPages(numPages)}
            loading={<div className="text-ec-body py-20">Certificaat laden...</div>}
            error={<div className="text-ec-red py-20">Kon het certificaat niet laden.</div>}
          >
            {Array.from(new Array(numPages), (_, i) => (
              <Page
                key={i + 1}
                pageNumber={i + 1}
                width={Math.min(window.innerWidth * 0.8, 750)}
                className="mb-4 shadow-lg"
                renderTextLayer={false}
                renderAnnotationLayer={false}
              />
            ))}
          </Document>
        </div>
      </div>
    </div>
  );
}
