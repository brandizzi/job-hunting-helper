import { SnakeNamingStrategy } from './snake-naming.strategy.ts';

describe('SnakeNamingStrategy', () => {
  const strategy = new SnakeNamingStrategy();

  it('names tables', () => {
    expect(strategy.tableName('ApplicationNote')).toBe('application_note');
    expect(strategy.tableName('User', 'app_user')).toBe('app_user');
  });

  it('names columns', () => {
    expect(strategy.columnName('jobTitle', undefined, [])).toBe('job_title');
    expect(strategy.columnName('profileURL', undefined, [])).toBe(
      'profile_url',
    );
  });

  it('prefixes embedded columns, such as partial dates', () => {
    expect(strategy.columnName('year', undefined, ['startDate'])).toBe(
      'start_date_year',
    );
  });

  it('names foreign keys', () => {
    expect(strategy.joinColumnName('createdBy', 'id')).toBe('created_by_id');
  });
});
