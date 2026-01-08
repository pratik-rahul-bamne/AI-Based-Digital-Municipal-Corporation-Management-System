const { mapRiskToPriority, buildPredictionLogEntry } = require('../utils/prediction_utils');

test('mapRiskToPriority maps correctly', () => {
  expect(mapRiskToPriority('critical')).toBe('urgent');
  expect(mapRiskToPriority('high')).toBe('high');
  expect(mapRiskToPriority('medium')).toBe('medium');
  expect(mapRiskToPriority('low')).toBe('low');
  expect(mapRiskToPriority('unknown')).toBeNull();
});

test('buildPredictionLogEntry returns a string containing key fields', () => {
  const pred = {
    overall_risk: 'high',
    overall_risk_score: 68.5,
    water_shortage: { risk_level: 'medium', risk_score: 40 },
    garbage_issue: { likelihood: 'high', likelihood_score: 60 },
    timestamp: '2025-01-01T12:00:00'
  };
  const entry = buildPredictionLogEntry({ complaintId: 123, wardId: 'W1', month: 5, prediction: pred, source: 'ai_service' });
  expect(typeof entry).toBe('string');
  expect(entry).toMatch(/Complaint ID: 123/);
  expect(entry).toMatch(/Ward: W1/);
  expect(entry).toMatch(/OverallRisk: high/);
  expect(entry).toMatch(/SuggestedPriority: high/);
});
