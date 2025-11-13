import type { Transaction, AppSettings } from '../types';
import { formatCurrency, formatDateTime } from './format';

export const printReceipt = async (
  transaction: Transaction,
  settings: AppSettings
) => {
  try {
    // Build receipt text
    const receiptText = buildReceiptText(transaction, settings);

    // For thermal printers, we'll use the Web Bluetooth API or fall back to window.print()
    if ('bluetooth' in navigator) {
      // Try to print via Bluetooth thermal printer
      await printViaBluetooth(receiptText);
    } else {
      // Fall back to browser print dialog
      printViaWindow(receiptText);
    }
  } catch (error) {
    console.error('Print error:', error);
    // Fall back to browser print
    printViaWindow(buildReceiptText(transaction, settings));
  }
};

const buildReceiptText = (
  transaction: Transaction,
  settings: AppSettings
): string => {
  const lines: string[] = [];

  // Header
  lines.push('================================');
  lines.push(settings.cafeName || 'Cafe POS');
  if (settings.cafeNameAr) {
    lines.push(settings.cafeNameAr);
  }
  if (settings.address) {
    lines.push(settings.address);
  }
  if (settings.phone) {
    lines.push(`Tel: ${settings.phone}`);
  }
  lines.push('================================');
  lines.push('');

  // Receipt info
  lines.push(`Receipt: ${transaction.receiptNumber}`);
  lines.push(`Date: ${formatDateTime(transaction.timestamp)}`);
  lines.push(`Cashier: ${transaction.employeeName}`);
  lines.push('================================');
  lines.push('');

  // Items
  lines.push('Item               Qty    Price');
  lines.push('--------------------------------');
  transaction.items.forEach((item) => {
    const name = item.productName.substring(0, 15).padEnd(15);
    const qty = item.quantity.toString().padStart(3);
    const price = formatCurrency(item.subtotal).padStart(12);
    lines.push(`${name} ${qty} ${price}`);
  });

  lines.push('================================');
  lines.push('');

  // Totals
  lines.push(
    `Subtotal:          ${formatCurrency(transaction.total).padStart(15)}`
  );
  lines.push(
    `Total:             ${formatCurrency(transaction.total).padStart(15)}`
  );
  lines.push(
    `Paid:              ${formatCurrency(transaction.amountPaid).padStart(15)}`
  );
  lines.push(
    `Change:            ${formatCurrency(transaction.change).padStart(15)}`
  );
  lines.push('');
  lines.push('================================');

  // Footer
  if (settings.receiptFooter) {
    lines.push('');
    lines.push(settings.receiptFooter);
  }
  lines.push('');
  lines.push('Thank you! / سوپاس / شكراً');
  lines.push('');
  lines.push('');
  lines.push('');

  return lines.join('\n');
};

const printViaBluetooth = async (text: string) => {
  try {
    // Request Bluetooth device
    const device = await (navigator as any).bluetooth.requestDevice({
      filters: [{ services: ['000018f0-0000-1000-8000-00805f9b34fb'] }],
      optionalServices: ['000018f0-0000-1000-8000-00805f9b34fb'],
    });

    // Connect to GATT server
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(
      '000018f0-0000-1000-8000-00805f9b34fb'
    );
    const characteristic = await service.getCharacteristic(
      '00002af1-0000-1000-8000-00805f9b34fb'
    );

    // Convert text to bytes and send
    const encoder = new TextEncoder();
    const data = encoder.encode(text);

    // Send data in chunks (thermal printers have limited buffer)
    const chunkSize = 512;
    for (let i = 0; i < data.length; i += chunkSize) {
      const chunk = data.slice(i, i + chunkSize);
      await characteristic.writeValue(chunk);
      // Small delay between chunks
      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    // Send paper cut command (if supported)
    const cutCommand = new Uint8Array([0x1d, 0x56, 0x00]);
    await characteristic.writeValue(cutCommand);
  } catch (error) {
    console.error('Bluetooth print error:', error);
    throw error;
  }
};

const printViaWindow = (text: string) => {
  // Create a hidden iframe for printing
  const iframe = document.createElement('iframe');
  iframe.style.display = 'none';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (iframeDoc) {
    iframeDoc.open();
    iframeDoc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt</title>
          <style>
            @media print {
              body {
                font-family: 'Courier New', monospace;
                font-size: 12px;
                width: 80mm;
                margin: 0;
                padding: 0;
              }
              pre {
                margin: 0;
                white-space: pre-wrap;
                word-wrap: break-word;
              }
            }
            @page {
              size: 80mm auto;
              margin: 0;
            }
          </style>
        </head>
        <body>
          <pre>${text}</pre>
        </body>
      </html>
    `);
    iframeDoc.close();

    // Wait for content to load, then print
    iframe.contentWindow?.focus();
    setTimeout(() => {
      iframe.contentWindow?.print();
      // Remove iframe after printing
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1000);
    }, 250);
  }
};

// Export receipt data as text file (alternative to printing)
export const downloadReceiptAsText = (
  transaction: Transaction,
  settings: AppSettings
) => {
  const text = buildReceiptText(transaction, settings);
  const blob = new Blob([text], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `receipt-${transaction.receiptNumber}.txt`;
  a.click();
  URL.revokeObjectURL(url);
};
