const { handler } = require('../lambda');
const Google = require('../google');
const migrate = require('../migrate');

jest.mock('../google');
jest.mock('../migrate');

describe('lambda handler', () => {
  let mockGetSheetData;

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetSheetData = jest.fn();
    Google.prototype.init = jest.fn().mockResolvedValue(undefined);
    Google.prototype.getSheetData = mockGetSheetData;
    
    process.env.GOOGLE_SHEET_ID = 'test-sheet-id';
    process.env.GOOGLE_SHEET_RANGE = 'Form Responses 1!A:C';
    
    // Set a fixed system time: Sun Jul 19 2026 13:21:00 CDT (which is 18:21:00 UTC)
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-07-19T18:21:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should find and migrate today\'s row in day mode', async () => {
    // 2026-07-19 is today's date
    mockGetSheetData.mockResolvedValue([
      ['2026-07-18T12:00:00.000Z', 'yesterday'],
      ['2026-07-19T06:00:00.000Z', 'today'],
      ['2026-07-20T12:00:00.000Z', 'tomorrow']
    ]);

    await handler({});

    // Row numbers are 1-based indices: index 1 is row 2
    expect(migrate).toHaveBeenCalledWith(2);
  });
});
