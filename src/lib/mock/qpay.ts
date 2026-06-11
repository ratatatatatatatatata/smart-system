/**
 * Mock QPay adapter. Replace with the real QPay v2 client later — keep the same interface.
 */
export type QpayInvoice = {
  invoiceNumber: string;
  qrText: string;
  qrImageDataUrl: string;
  deeplink: string;
};

export async function createQpayInvoice(opts: { amount: number; description: string }): Promise<QpayInvoice> {
  const invoiceNumber = `INV-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 900 + 100)}`;
  const qrText = `0002010102126500MN_QPAY_MOCK|${invoiceNumber}|${opts.amount}|${opts.description}`;
  return {
    invoiceNumber,
    qrText,
    qrImageDataUrl: "",
    deeplink: `qpaymock://invoice/${invoiceNumber}`,
  };
}

export async function checkQpayInvoice(_invoiceNumber: string): Promise<{ paid: boolean }> {
  // In the mock flow payment is confirmed with the "Төлсөн гэж тэмдэглэх" demo button.
  return { paid: false };
}
