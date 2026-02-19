import { buildPromptMessages } from './prompts';
import type { AIFieldContext } from '@/types/ai';

const mockContext: AIFieldContext = {
  employmentStatus: 'unemployed',
  numberOfDependents: 3,
  currency: 'USD',
  monthlyIncome: 500,
  housingStatus: 'renting',
};

describe('buildPromptMessages', () => {
  it('returns an array of 2 messages (system + user)', () => {
    const msgs = buildPromptMessages('currentFinancialSituation', mockContext, 'en');
    expect(msgs).toHaveLength(2);
    expect(msgs[0].role).toBe('system');
    expect(msgs[1].role).toBe('user');
  });

  it('uses English system prompt when language is "en"', () => {
    const msgs = buildPromptMessages('currentFinancialSituation', mockContext, 'en');
    expect(msgs[0].content).toContain('social support application form');
  });

  it('uses Arabic system prompt when language is "ar"', () => {
    const msgs = buildPromptMessages('currentFinancialSituation', mockContext, 'ar');
    expect(msgs[0].content).toContain('نموذج طلب الدعم');
  });

  it('includes employment context in currentFinancialSituation prompt', () => {
    const msgs = buildPromptMessages('currentFinancialSituation', mockContext, 'en');
    const userMsg = msgs[1].content;
    expect(userMsg).toContain('unemployed');
    expect(userMsg).toContain('3');
    expect(userMsg).toContain('500 USD');
    expect(userMsg).toContain('renting');
  });

  it('includes employment context in employmentCircumstances prompt', () => {
    const msgs = buildPromptMessages('employmentCircumstances', mockContext, 'en');
    const userMsg = msgs[1].content;
    expect(userMsg).toContain('unemployed');
    expect(userMsg).toContain('employment circumstances');
  });

  it('includes housing context in reasonForApplying prompt', () => {
    const msgs = buildPromptMessages('reasonForApplying', mockContext, 'en');
    const userMsg = msgs[1].content;
    expect(userMsg).toContain('renting');
    expect(userMsg).toContain('why I am applying');
  });

  it('handles empty context gracefully', () => {
    const emptyContext: AIFieldContext = {
      employmentStatus: '',
      numberOfDependents: '',
      currency: '',
      monthlyIncome: '',
      housingStatus: '',
    };
    const msgs = buildPromptMessages('currentFinancialSituation', emptyContext, 'en');
    expect(msgs[1].content).toContain('not specified');
  });

  it('requests response in Arabic when language is "ar"', () => {
    const msgs = buildPromptMessages('currentFinancialSituation', mockContext, 'ar');
    expect(msgs[1].content).toContain('Respond in Arabic');
  });

  it('requests response in English when language is "en"', () => {
    const msgs = buildPromptMessages('currentFinancialSituation', mockContext, 'en');
    expect(msgs[1].content).toContain('Respond in English');
  });
});
