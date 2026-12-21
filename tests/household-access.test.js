import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ getDatabase: vi.fn() }));

vi.mock('../src/server/database.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getDatabase: mocks.getDatabase,
}));

const { requireHousehold } = await import('../src/server/households.js');

const HOUSEHOLD = '507f1f77bcf86cd799439011';
const OTHER_HOUSEHOLD = '507f1f77bcf86cd799439012';

const databaseWith = ({ household, membership }) => ({
  collection: vi.fn((name) => ({
    findOne: vi.fn(async (filter) => {
      if (name === 'households') {
        return household && filter._id === household._id ? household : null;
      }
      if (name === 'memberships') {
        return membership
          && filter.householdId === membership.householdId
          && filter.userId === membership.userId
          ? membership
          : null;
      }
      throw new Error(`Unexpected collection ${name}`);
    }),
  })),
});

describe('household membership boundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('refuses a signed-in user with no membership in the requested household', async () => {
    const household = { _id: OTHER_HOUSEHOLD, ownerId: 'user-2' };
    const membership = { householdId: OTHER_HOUSEHOLD, userId: 'user-2', role: 'owner' };
    mocks.getDatabase.mockResolvedValue(databaseWith({ household, membership }));

    await expect(requireHousehold({ id: 'user-1' }, OTHER_HOUSEHOLD))
      .rejects.toMatchObject({ status: 403 });
  });

  it('returns the household and membership only for that same user and household', async () => {
    const household = { _id: HOUSEHOLD, ownerId: 'user-1' };
    const membership = { householdId: HOUSEHOLD, userId: 'user-1', role: 'adult' };
    mocks.getDatabase.mockResolvedValue(databaseWith({ household, membership }));

    await expect(requireHousehold({ id: 'user-1' }, HOUSEHOLD))
      .resolves.toEqual({ household, membership });
    await expect(requireHousehold({ id: 'user-2' }, HOUSEHOLD))
      .rejects.toMatchObject({ status: 403 });
  });

  it('rejects malformed and unknown household ids without returning data', async () => {
    mocks.getDatabase.mockResolvedValue(databaseWith({ household: null, membership: null }));

    await expect(requireHousehold({ id: 'user-1' }, 'not-a-household'))
      .rejects.toMatchObject({ status: 400 });
    await expect(requireHousehold({ id: 'user-1' }, OTHER_HOUSEHOLD))
      .rejects.toMatchObject({ status: 404 });
  });

  it('blocks ordinary access while a household is being deleted', async () => {
    const household = { _id: HOUSEHOLD, ownerId: 'user-1', deletingAt: new Date() };
    const membership = { householdId: HOUSEHOLD, userId: 'user-1', role: 'owner' };
    mocks.getDatabase.mockResolvedValue(databaseWith({ household, membership }));

    await expect(requireHousehold({ id: 'user-1' }, HOUSEHOLD))
      .rejects.toMatchObject({ status: 410 });
  });
});
