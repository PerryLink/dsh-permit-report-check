import { describe, it, expect } from 'vitest';
import {
  evaluatePermitReport,
  checkRuleFreshness,
  PERMIT_REPORT_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-permit-report-check v2 compliance module', () => {
  it('passes valid non-expired permit report', () => {
    const res = evaluatePermitReport(
      {
        permitNo: '许字〔2026〕第018号',
        issuingAuthority: '市住房和城乡建设局',
        validUntil: '2027-06-30',
        hasOfficialSeal: true,
        projectScopeMatched: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags expired permit and scope mismatch', () => {
    const res = evaluatePermitReport(
      {
        permitNo: '许字〔2024〕第002号',
        issuingAuthority: '市生态环境局',
        validUntil: '2025-12-31',
        hasOfficialSeal: false,
        projectScopeMatched: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.filter((f) => f.severity === 'error').length).toBeGreaterThanOrEqual(3);
  });

  it('warns on stale medium-volatility rules beyond 180 days', () => {
    const warnings = checkRuleFreshness(PERMIT_REPORT_RULES, new Date('2027-07-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('180');
  });
});
