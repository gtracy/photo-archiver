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
    
    // Set a fixed system time: Sun Jul 19 2026 00:30:00 CDT (which is 05:30:00 UTC on Jul 19)
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-07-19T05:30:00Z'));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('should find and migrate the prior day\'s row by default in day mode', async () => {
    // Current time is Jul 19 00:30 CDT -> target date is Jul 18 (yesterday/prior day)
    mockGetSheetData.mockResolvedValue([
      ['2026-07-18T12:00:00.000Z', 'prior day / yesterday'],
      ['2026-07-19T06:00:00.000Z', 'current day / today'],
      ['2026-07-20T12:00:00.000Z', 'tomorrow']
    ]);

    await handler({});

    // Prior day (2026-07-18) is at index 0 -> row 1
    expect(migrate).toHaveBeenCalledWith(1);
  });

  it('should support custom date_offset in event payload', async () => {
    // Current time is Jul 19 00:30 CDT -> with date_offset: 0, target date is Jul 19 (current day)
    mockGetSheetData.mockResolvedValue([
      ['2026-07-18T12:00:00.000Z', 'prior day / yesterday'],
      ['2026-07-19T06:00:00.000Z', 'current day / today'],
      ['2026-07-20T12:00:00.000Z', 'tomorrow']
    ]);

    await handler({ date_offset: 0 });

    // Current day (2026-07-19) is at index 1 -> row 2
    expect(migrate).toHaveBeenCalledWith(2);
  });
});
