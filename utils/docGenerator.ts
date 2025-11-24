/**
 * Converts HTML content to a Blob downloadable as .doc
 * Includes specific Word XML namespaces and CSS for ND30 formatting.
 */
export const downloadAsDoc = (htmlContent: string, filename: string) => {
  const header = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${filename}</title>
      <style>
        /* Decree 30/2020/ND-CP Standard Margins */
        @page {
          size: A4;
          /* Top Right Bottom Left */
          margin: 2cm 1.5cm 2cm 3cm; 
          mso-page-orientation: portrait;
        }
        body {
          font-family: 'Times New Roman', Times, serif;
          font-size: 14pt;
          line-height: 1.5;
          tab-interval: 1.27cm;
        }
        table {
          border-collapse: collapse;
          width: 100%;
        }
        td {
          vertical-align: top;
          padding: 0;
        }
        /* Ensure generic paragraphs don't have too much spacing in Word */
        p { margin: 6pt 0; }
        
        /* Hide generic borders but keep layout */
        table, td { border: none; }
      </style>
    </head>
    <body>
  `;
  
  const footer = "</body></html>";
  
  // Combine parts
  const sourceHTML = header + htmlContent + footer;

  const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
  const fileDownload = document.createElement("a");
  document.body.appendChild(fileDownload);
  fileDownload.href = source;
  fileDownload.download = `${filename}.doc`;
  fileDownload.click();
  document.body.removeChild(fileDownload);
};