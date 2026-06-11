/**
 * Mock insurance-company API adapter (policy issuance).
 * Replace `issuePolicy` with each insurer's real API client later.
 */
export async function issuePolicy(opts: {
  companyId: string;
  contractNumber: string;
}): Promise<{ policyNumber: string }> {
  await new Promise((r) => setTimeout(r, 200));
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return { policyNumber: `POL-${new Date().getFullYear()}-${opts.contractNumber.slice(-6)}${rand}` };
}
