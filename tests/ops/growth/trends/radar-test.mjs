import { analyzeTrendsData } from '../ops/growth/trends/radar.mjs';

describe('Trends Data Analysis', () => {
  it('should return INCOMPLETE status when Trends data is missing', async () => {
    const result = await analyzeTrendsData(null, [], []);
    expect(result.status).toBe('INCOMPLETE');
    expect(result.message).toBe('Missing or invalid Trends data for analysis');
    expect(result.insights).toEqual([]);
  });

  it('should merge Trends data with GSC and Bing metrics', async () => {
    const trendsData = {
      status: 'IMPORTED',
      data: [{
        date: '2026-11-14',
        normalizedSignal: '20',
        topQueries: ['Stripchat alternatives'],
        risingQueries: ['Chaturbate alternatives']
      }]
    };
    
    const gscData = [{
      query: 'Stripchat alternatives',
      impressions: 1000,
      ctr: 0.05
    }];
    
    const bingData = [{
      keyword: 'Stripchat alternatives',
      searchVolume: 5000,
      trend: 15
    }];
    
    const result = await analyzeTrendsData(trendsData, gscData, bingData);
    
    expect(result.status).toBe('ANALYZED');
    expect(result.insights[0].gscImpressions).toBe(1000);
    expect(result.insights[0].gscCtr).toBe(0.05);
    expect(result.insights[0].bingSearchVolume).toBe(5000);
    expect(result.insights[0].bingTrend).toBe(15);
  });
});