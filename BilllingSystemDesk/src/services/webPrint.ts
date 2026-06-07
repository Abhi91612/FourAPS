/** Print invoice HTML in browser (expo-print on web only prints the visible page) */
export function printHtmlInBrowser(html: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('Print is not available'));
      return;
    }

    const iframe = document.createElement('iframe');
    iframe.setAttribute(
      'style',
      'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden',
    );
    document.body.appendChild(iframe);

    const win = iframe.contentWindow;
    const doc = win?.document;
    if (!win || !doc) {
      document.body.removeChild(iframe);
      reject(new Error('Could not open print view'));
      return;
    }

    const cleanup = () => {
      if (iframe.parentNode) {
        document.body.removeChild(iframe);
      }
    };

    doc.open();
    doc.write(html);
    doc.close();

    setTimeout(() => {
      try {
        win.focus();
        win.print();
        cleanup();
        resolve();
      } catch (error) {
        cleanup();
        reject(error);
      }
    }, 400);
  });
}

/** Open invoice HTML in a new tab (web PDF / save fallback) */
export function openHtmlInNewTab(html: string): string {
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const uri = URL.createObjectURL(blob);
  if (typeof window !== 'undefined') {
    window.open(uri, '_blank', 'noopener,noreferrer');
  }
  return uri;
}

/** Trigger file download of invoice HTML on web */
export function downloadHtmlInBrowser(html: string, fileName: string): boolean {
  if (typeof document === 'undefined') return false;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
  return true;
}
