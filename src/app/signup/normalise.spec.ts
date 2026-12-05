import { normaliseEmail, normaliseName } from './normalise';

describe('normaliseName', () => {
  it('trims and collapses inner whitespace', () => {
    expect(normaliseName('  Mary   Jane  ')).toBe('Mary Jane');
  });
});

describe('normaliseEmail', () => {
  it('trims and lowercases', () => {
    expect(normaliseEmail('  Alex.Watt@Example.COM ')).toBe('alex.watt@example.com');
  });
});
