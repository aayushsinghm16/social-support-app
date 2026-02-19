/**
 * @jest-environment jsdom
 */

// Polyfill structuredClone for jsdom (required by fake-indexeddb)
if (typeof globalThis.structuredClone === 'undefined') {
  globalThis.structuredClone = <T>(val: T): T => JSON.parse(JSON.stringify(val));
}

import 'fake-indexeddb/auto';
import {
  saveApplication,
  getAllApplications,
  deleteApplication,
} from './db';
import type { ApplicationFormData } from '@/types/form';

const mockApplication: ApplicationFormData = {
  fullName: 'John Doe',
  nationalId: '1234567890',
  dateOfBirth: '1990-01-15',
  gender: 'male',
  address: '123 Main St',
  city: 'Riyadh',
  state: 'Riyadh',
  country: 'SA',
  phone: '+966501234567',
  email: 'john@example.com',
  maritalStatus: 'married',
  numberOfDependents: 3,
  employmentStatus: 'employed',
  currency: 'SAR',
  monthlyIncome: 5000,
  housingStatus: 'rent',
  currentFinancialSituation: 'Need support for family medical expenses that are very high and ongoing.',
  employmentCircumstances: 'Currently employed part-time due to health limitations affecting ability to work full hours.',
  reasonForApplying: 'Seeking temporary financial assistance to cover medical bills and basic living expenses.',
};

describe('IndexedDB Service', () => {
  beforeEach(() => {
    // Reset IndexedDB between tests
    indexedDB = new IDBFactory();
  });

  it('saves an application and returns an ID', async () => {
    const id = await saveApplication(mockApplication);
    expect(id).toBeDefined();
    expect(typeof id).toBe('number');
    expect(id).toBeGreaterThan(0);
  });

  it('retrieves all saved applications', async () => {
    await saveApplication(mockApplication);
    await saveApplication({ ...mockApplication, fullName: 'Jane Smith' });

    const apps = await getAllApplications();
    expect(apps).toHaveLength(2);
    expect(apps[0].data.fullName).toBeDefined();
    expect(apps[1].data.fullName).toBeDefined();

    const names = apps.map((a) => a.data.fullName);
    expect(names).toContain('John Doe');
    expect(names).toContain('Jane Smith');
  });

  it('returns applications sorted newest first', async () => {
    await saveApplication(mockApplication);
    // Small delay to ensure different timestamps
    await new Promise((r) => setTimeout(r, 10));
    await saveApplication({ ...mockApplication, fullName: 'Second' });

    const apps = await getAllApplications();
    expect(apps[0].data.fullName).toBe('Second');
    expect(apps[1].data.fullName).toBe('John Doe');
  });

  it('each record includes submittedAt timestamp', async () => {
    await saveApplication(mockApplication);
    const apps = await getAllApplications();
    expect(apps[0].submittedAt).toBeDefined();
    // Should be a valid ISO date string
    expect(new Date(apps[0].submittedAt).getTime()).not.toBeNaN();
  });

  it('deletes an application by ID', async () => {
    const id = await saveApplication(mockApplication);
    expect(id).not.toBeNull();

    const deleted = await deleteApplication(id!);
    expect(deleted).toBe(true);

    const apps = await getAllApplications();
    expect(apps).toHaveLength(0);
  });

  it('returns empty array when no applications exist', async () => {
    const apps = await getAllApplications();
    expect(apps).toEqual([]);
  });

  it('preserves all form data fields', async () => {
    await saveApplication(mockApplication);
    const apps = await getAllApplications();
    const saved = apps[0].data;

    expect(saved.fullName).toBe('John Doe');
    expect(saved.currency).toBe('SAR');
    expect(saved.monthlyIncome).toBe(5000);
    expect(saved.maritalStatus).toBe('married');
    expect(saved.numberOfDependents).toBe(3);
    expect(saved.currentFinancialSituation).toContain('medical expenses');
  });
});
