export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface PermitReportPayload {
  permitNo?: string;
  issuingAuthority?: string;
  validUntil?: string;
  hasOfficialSeal?: boolean;
  projectScopeMatched?: boolean;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-permit-report-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const PERMIT_REPORT_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'PRC-001',
    title: '许可文号、发证机关及签章完整性校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
  {
    ruleId: 'PRC-002',
    title: '行政许可有效期与工程范围一致性校验',
    severity: 'error',
    volatility: 'medium',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-10-15',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluatePermitReport(
  payload: PermitReportPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (!payload.permitNo || !payload.issuingAuthority || !payload.hasOfficialSeal) {
    findings.push({
      ruleId: 'PRC-001',
      title: '许可文号、发证机关及签章完整性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'permitNo',
      message: '许可文号、发证机关或公章核验项缺失，需补齐审批要件。',
    });
  }

  if (payload.validUntil) {
    const expiryMs = Date.parse(payload.validUntil);
    if (!Number.isNaN(expiryMs) && expiryMs < now.getTime()) {
      findings.push({
        ruleId: 'PRC-002',
        title: '行政许可有效期与工程范围一致性校验',
        severity: 'error',
        source: 'deterministic_rule',
        field: 'validUntil',
        message: `行政许可已于 ${payload.validUntil} 过期，需办理延期或重新申领。`,
      });
    }
  } else {
    findings.push({
      ruleId: 'PRC-002',
      title: '行政许可有效期与工程范围一致性校验',
      severity: 'warning',
      source: 'deterministic_rule',
      field: 'validUntil',
      message: '未填写许可有效期截止日，无法自动核验时效性。',
    });
  }

  if (payload.projectScopeMatched === false) {
    findings.push({
      ruleId: 'PRC-002',
      title: '行政许可有效期与工程范围一致性校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'projectScopeMatched',
      message: '申报范围与许可批复范围不一致，存在超范围实施风险。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-permit-report-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(PERMIT_REPORT_RULES, now),
    findings,
    disclaimer: '本结果仅为行政许可报告形式预审参考，不替代主管部门正式审批结论。',
  };
}
