import { describe, it, expect } from 'vitest';
import { ALL_EXAMS } from '../exam-registry';
import { VENDORS, VENDOR_CATEGORIES, getVendorEntries } from '../vendors';

describe('vendors', () => {
  it('has unique vendor names', () => {
    const names = VENDORS.map((v) => v.name.toLowerCase());
    expect(new Set(names).size).toBe(names.length);
  });

  it('lists the large vendors with their exam counts', () => {
    const count = (name: string) => VENDORS.find((v) => v.name === name)?.examCount;
    expect(count('Microsoft')).toBe(237);
    expect(count('Cisco')).toBe(212);
    expect(count('CompTIA')).toBe(56);
  });

  it('maps every mapped vendor to a vendor in the list', () => {
    for (const name of Object.keys(VENDOR_CATEGORIES)) {
      expect(VENDORS.some((v) => v.name === name)).toBe(true);
    }
  });

  it('attaches every registry exam to exactly one vendor', () => {
    const entries = getVendorEntries();
    for (const exam of ALL_EXAMS) {
      expect(entries.filter((v) => v.exams.some((e) => e.id === exam.id))).toHaveLength(1);
    }
  });

  it('leaves vendors without quizzes with no exams', () => {
    const cisco = getVendorEntries().find((v) => v.name === 'Cisco');
    expect(cisco?.exams).toEqual([]);
  });

  it('sorts vendors alphabetically ignoring case', () => {
    const names = getVendorEntries().map((v) => v.name.toLowerCase());
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
