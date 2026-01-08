/**
 * Prediction Utilities
 * - mapRiskToPriority: explainable mapping from overall_risk to priority
 * - buildPredictionLogEntry: create a human-readable log entry
 */

function mapRiskToPriority(overallRisk) {
  // Explainable, deterministic mapping used by automation rules
  const mapping = {
    critical: 'urgent',
    high: 'high',
    medium: 'medium',
    low: 'low'
  };
  return mapping[overallRisk] || null;
}

function buildPredictionLogEntry({ complaintId, wardId, month, prediction, source = 'ai_service' }) {
  // Build a concise, human-readable explanation of automated decision
  const parts = [];
  parts.push(`Complaint ID: ${complaintId}`);
  parts.push(`Ward: ${wardId}`);
  parts.push(`Month: ${month}`);
  parts.push(`Source: ${source}`);

  if (!prediction) {
    parts.push('Prediction: <none>');
    parts.push('Decision: No automated action taken');
    return parts.join(' | ');
  }

  // Include key inputs and outputs
  if (prediction.overall_risk) parts.push(`OverallRisk: ${prediction.overall_risk}`);
  if (prediction.overall_risk_score !== undefined) parts.push(`OverallScore: ${prediction.overall_risk_score}`);
  if (prediction.water_shortage && prediction.water_shortage.risk_level)
    parts.push(`WaterRisk: ${prediction.water_shortage.risk_level}(${prediction.water_shortage.risk_score})`);
  if (prediction.garbage_issue && prediction.garbage_issue.likelihood)
    parts.push(`GarbageLikelihood: ${prediction.garbage_issue.likelihood}(${prediction.garbage_issue.likelihood_score})`);

  // Automation decision (priority suggestion)
  const suggested = mapRiskToPriority(prediction.overall_risk);
  if (suggested) parts.push(`SuggestedPriority: ${suggested}`);
  if (prediction.timestamp) parts.push(`PredictedAt: ${prediction.timestamp}`);

  parts.push('Reasoning: Mapped overall risk to priority using deterministic rule.');

  return parts.join(' | ');
}

module.exports = { mapRiskToPriority, buildPredictionLogEntry };
