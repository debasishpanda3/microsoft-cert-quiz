import { describe, it, expect } from 'vitest';
import {
  EMPLOYEES,
  TALENT_TOTAL,
  TRACK_COUNTS,
  TALENT_TRACKS,
  DEFAULT_LOCATION,
  EXPERIENCE_LEVELS,
} from '@/lib/talent-data';

describe('talent directory (dummy data)', () => {
  it('has exactly 1,222 employees in Bhubaneswar', () => {
    expect(EMPLOYEES).toHaveLength(TALENT_TOTAL);
    expect(TALENT_TOTAL).toBe(1222);
    expect(EMPLOYEES.every((e) => e.location === DEFAULT_LOCATION)).toBe(true);
  });

  it('is 70% SAP and 30% spread over the five other tracks', () => {
    const sap = EMPLOYEES.filter((e) => e.track === 'SAP').length;
    expect(sap).toBe(855);
    expect(sap / TALENT_TOTAL).toBeGreaterThan(0.699);
    expect(sap / TALENT_TOTAL).toBeLessThan(0.701);
    for (const t of TALENT_TRACKS) {
      expect(EMPLOYEES.filter((e) => e.track === t).length).toBe(TRACK_COUNTS[t]);
    }
    expect(TALENT_TRACKS).toHaveLength(6);
  });

  it('has unique ids, names and Slack handles', () => {
    expect(new Set(EMPLOYEES.map((e) => e.id)).size).toBe(TALENT_TOTAL);
    expect(new Set(EMPLOYEES.map((e) => e.name)).size).toBe(TALENT_TOTAL);
    expect(new Set(EMPLOYEES.map((e) => e.slackHandle)).size).toBe(TALENT_TOTAL);
  });

  it('has valid experience, skills and availability on every record', () => {
    for (const e of EMPLOYEES) {
      expect(EXPERIENCE_LEVELS).toContain(e.level);
      expect(e.years).toBeGreaterThanOrEqual(0);
      expect(e.skills.length).toBeGreaterThanOrEqual(3);
      expect(new Set(e.skills).size).toBe(e.skills.length);
      if (e.availability === 'available' || e.availability === 'partial') expect(e.freeInWeeks).toBe(0);
      else expect(e.freeInWeeks).toBeGreaterThan(0);
    }
  });
});
