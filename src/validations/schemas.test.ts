import { personalInfoSchema } from './personalInfo.schema';
import { familyFinancialSchema } from './familyFinancial.schema';
import { situationDescriptionSchema } from './situationDescription.schema';

describe('personalInfoSchema', () => {
  const validData = {
    fullName: 'John Doe',
    nationalId: '1234567890',
    dateOfBirth: '1990-01-15',
    gender: 'male',
    address: '123 Main Street',
    city: 'Riyadh',
    state: 'Riyadh',
    country: 'SA',
    phone: '+966501234567',
    email: 'john@example.com',
  };

  it('accepts valid data', () => {
    const result = personalInfoSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('requires fullName', () => {
    const result = personalInfoSchema.safeParse({ ...validData, fullName: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.fullNameRequired');
    }
  });

  it('requires fullName min 2 chars', () => {
    const result = personalInfoSchema.safeParse({ ...validData, fullName: 'A' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.fullNameMin');
    }
  });

  it('requires nationalId', () => {
    const result = personalInfoSchema.safeParse({ ...validData, nationalId: '' });
    expect(result.success).toBe(false);
  });

  it('validates nationalId format', () => {
    const result = personalInfoSchema.safeParse({ ...validData, nationalId: '!@#' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.nationalIdFormat');
    }
  });

  it('requires dateOfBirth', () => {
    const result = personalInfoSchema.safeParse({ ...validData, dateOfBirth: '' });
    expect(result.success).toBe(false);
  });

  it('validates age >= 18', () => {
    const today = new Date();
    const underageDate = new Date(today.getFullYear() - 10, today.getMonth(), today.getDate());
    const result = personalInfoSchema.safeParse({
      ...validData,
      dateOfBirth: underageDate.toISOString().split('T')[0],
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const ageIssue = result.error.issues.find(
        (i) => i.message === 'form:validation.dateOfBirthAge'
      );
      expect(ageIssue).toBeDefined();
    }
  });

  it('requires gender', () => {
    const result = personalInfoSchema.safeParse({ ...validData, gender: '' });
    expect(result.success).toBe(false);
  });

  it('validates gender options', () => {
    const result = personalInfoSchema.safeParse({ ...validData, gender: 'invalid' });
    expect(result.success).toBe(false);
  });

  it('requires address', () => {
    const result = personalInfoSchema.safeParse({ ...validData, address: '' });
    expect(result.success).toBe(false);
  });

  it('requires city', () => {
    const result = personalInfoSchema.safeParse({ ...validData, city: '' });
    expect(result.success).toBe(false);
  });

  it('requires state', () => {
    const result = personalInfoSchema.safeParse({ ...validData, state: '' });
    expect(result.success).toBe(false);
  });

  it('requires country', () => {
    const result = personalInfoSchema.safeParse({ ...validData, country: '' });
    expect(result.success).toBe(false);
  });

  it('requires phone', () => {
    const result = personalInfoSchema.safeParse({ ...validData, phone: '' });
    expect(result.success).toBe(false);
  });

  it('validates phone format', () => {
    const result = personalInfoSchema.safeParse({ ...validData, phone: 'abc' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.phoneFormat');
    }
  });

  it('requires email', () => {
    const result = personalInfoSchema.safeParse({ ...validData, email: '' });
    expect(result.success).toBe(false);
  });

  it('validates email format', () => {
    const result = personalInfoSchema.safeParse({ ...validData, email: 'not-email' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.emailFormat');
    }
  });
});

describe('familyFinancialSchema', () => {
  const validData = {
    maritalStatus: 'single',
    numberOfDependents: 0,
    employmentStatus: 'employed',
    currency: 'USD',
    monthlyIncome: 5000,
    housingStatus: 'rent',
  };

  it('accepts valid data', () => {
    const result = familyFinancialSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('requires maritalStatus', () => {
    const result = familyFinancialSchema.safeParse({ ...validData, maritalStatus: '' });
    expect(result.success).toBe(false);
  });

  it('validates maritalStatus options', () => {
    const result = familyFinancialSchema.safeParse({ ...validData, maritalStatus: 'invalid' });
    expect(result.success).toBe(false);
  });

  it('requires numberOfDependents as number', () => {
    const result = familyFinancialSchema.safeParse({
      ...validData,
      numberOfDependents: 'abc' as unknown,
    });
    expect(result.success).toBe(false);
  });

  it('validates numberOfDependents >= 0', () => {
    const result = familyFinancialSchema.safeParse({
      ...validData,
      numberOfDependents: -1,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.numberOfDependentsMin');
    }
  });

  it('requires employmentStatus', () => {
    const result = familyFinancialSchema.safeParse({ ...validData, employmentStatus: '' });
    expect(result.success).toBe(false);
  });

  it('validates employmentStatus options', () => {
    const result = familyFinancialSchema.safeParse({
      ...validData,
      employmentStatus: 'freelancer',
    });
    expect(result.success).toBe(false);
  });

  it('requires monthlyIncome as number', () => {
    const result = familyFinancialSchema.safeParse({
      ...validData,
      monthlyIncome: 'abc' as unknown,
    });
    expect(result.success).toBe(false);
  });

  it('validates monthlyIncome >= 0', () => {
    const result = familyFinancialSchema.safeParse({
      ...validData,
      monthlyIncome: -100,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.monthlyIncomeMin');
    }
  });

  it('requires currency', () => {
    const result = familyFinancialSchema.safeParse({ ...validData, currency: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.currencyRequired');
    }
  });

  it('requires housingStatus', () => {
    const result = familyFinancialSchema.safeParse({ ...validData, housingStatus: '' });
    expect(result.success).toBe(false);
  });

  it('validates housingStatus options', () => {
    const result = familyFinancialSchema.safeParse({ ...validData, housingStatus: 'other' });
    expect(result.success).toBe(false);
  });
});

describe('situationDescriptionSchema', () => {
  const validData = {
    currentFinancialSituation:
      'I am currently struggling with my finances and need assistance to support my family.',
    employmentCircumstances:
      'I was recently laid off from my job due to company downsizing and am actively seeking new employment.',
    reasonForApplying:
      'I am applying for social support to help cover basic living expenses while I search for a new job.',
  };

  it('accepts valid data', () => {
    const result = situationDescriptionSchema.safeParse(validData);
    expect(result.success).toBe(true);
  });

  it('requires currentFinancialSituation', () => {
    const result = situationDescriptionSchema.safeParse({
      ...validData,
      currentFinancialSituation: '',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.descriptionRequired');
    }
  });

  it('validates minimum length for descriptions', () => {
    const result = situationDescriptionSchema.safeParse({
      ...validData,
      currentFinancialSituation: 'Too short',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe('form:validation.descriptionMin');
    }
  });

  it('requires employmentCircumstances', () => {
    const result = situationDescriptionSchema.safeParse({
      ...validData,
      employmentCircumstances: '',
    });
    expect(result.success).toBe(false);
  });

  it('requires reasonForApplying', () => {
    const result = situationDescriptionSchema.safeParse({
      ...validData,
      reasonForApplying: '',
    });
    expect(result.success).toBe(false);
  });
});
