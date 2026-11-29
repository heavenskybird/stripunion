import { collectTrendsData } from '../ops/growth/trends/collect.mjs';

describe('Google Trends Data Collection', () => {
  beforeEach(() => {
    // Mock dependencies
    jest.spyOn(Date, 'now').mockReturnValue(1635676800000); // 2021-11-01T00:00:00Z
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should return NOT_GRANTED status when API access is not granted', async () => {
    const result = await collectTrendsData();
    expect(result.status).toBe('NOT_GRANTED');
    expect(result.message).toBe('Google Trends API access not granted (alpha application required)');
    expect(result.data).toBeNull();
  });

  it('should import CSV data when API access is granted', async () => {
    // Mock the checkTrendsApiAccess to return GRANTED
    const originalCheck = require('../ops/growth/trends/collect.mjs').checkTrendsApiAccess;
    require('../ops/growth/trends/collect.mjs').checkTrendsApiAccess = jest.fn().mockResolvedValue('GRANTED');

    const result = await collectTrendsData();
    
    expect(result.status).toBe('IMPORTED');
    expect(result.data).toBeDefined();
    expect(result.data.length).toBeGreaterThan(0);
    
    // Restore original function
    require('../ops/growth/trends/collect.mjs').checkTrendsApiAccess = originalCheck;
  });
});