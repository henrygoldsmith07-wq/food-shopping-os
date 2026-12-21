import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  requireUser: vi.fn(),
  requireHousehold: vi.fn(),
  getDatabase: vi.fn(),
}));

vi.mock('../src/server/api.js', async (importOriginal) => ({
  ...(await importOriginal()),
  requireUser: mocks.requireUser,
  rateLimit: vi.fn(),
}));
vi.mock('../src/server/households.js', async (importOriginal) => ({
  ...(await importOriginal()),
  requireHousehold: mocks.requireHousehold,
}));
vi.mock('../src/server/database.js', async (importOriginal) => ({
  ...(await importOriginal()),
  getDatabase: mocks.getDatabase,
}));

const { POST, DELETE } = await import('../src/app/api/households/invitations/route.js');

const HOUSEHOLD = '507f1f77bcf86cd799439011';
const OTHER_HOUSEHOLD = '507f1f77bcf86cd799439012';
const ORIGIN = 'https://forq.example';

const request = (method, body, id = null) => new Request(
  `${ORIGIN}/api/households/invitations${id ? `?id=${id}` : ''}`,
  {
    method,
    headers: {
      origin: ORIGIN,
      'content-type': 'application/json',
      'x-forq-household-id': HOUSEHOLD,
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  },
);

const membership = (role, permissions = ['shopping']) => ({
  household: { _id: HOUSEHOLD },
  membership: { role, permissions },
});

describe('invitation route security', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.requireUser.mockResolvedValue({ id: 'user-1', email: 'admin@example.com', name: 'Admin' });
    mocks.requireHousehold.mockResolvedValue(membership('adult'));
  });

  it('refuses non-admin creation and revocation before touching invitation data', async () => {
    const created = await POST(request('POST', {
      email: 'new@example.com', role: 'adult', permissions: ['shopping'],
    }));
    const revoked = await DELETE(request('DELETE', { id: 'aaaaaaaaaaaaaaaaaaaaaaaa' }));

    expect(created.status).toBe(403);
    expect(revoked.status).toBe(403);
    expect(mocks.getDatabase).not.toHaveBeenCalled();
  });

  it('rejects an owner role and admin permission instead of storing them', async () => {
    mocks.requireHousehold.mockResolvedValue(membership('admin', ['shopping', 'admin']));
    const insertOne = vi.fn();
    mocks.getDatabase.mockResolvedValue({ collection: vi.fn(() => ({ insertOne })) });

    const response = await POST(request('POST', {
      email: 'new@example.com', role: 'owner', permissions: ['shopping', 'admin'],
    }));

    expect(response.status).toBe(400);
    expect(insertOne).not.toHaveBeenCalled();
  });

  it('strips extra fields and clamps grants to the inviter’s own permissions', async () => {
    mocks.requireHousehold.mockResolvedValue(membership('admin', ['shopping', 'admin']));
    const insertOne = vi.fn().mockResolvedValue({ insertedId: 'invitation-1' });
    const auditInsertOne = vi.fn().mockResolvedValue({ insertedId: 'audit-1' });
    mocks.getDatabase.mockResolvedValue({
      collection: vi.fn((name) => ({
        insertOne: name === 'invitations' ? insertOne : auditInsertOne,
      })),
    });

    const response = await POST(request('POST', {
      email: 'New@Example.com',
      role: 'adult',
      permissions: ['shopping', 'health'],
      householdId: OTHER_HOUSEHOLD,
      isAdmin: true,
      emailVerified: true,
    }));

    expect(response.status).toBe(201);
    expect(insertOne).toHaveBeenCalledWith(expect.objectContaining({
      householdId: HOUSEHOLD,
      email: 'new@example.com',
      role: 'adult',
      permissions: ['shopping'],
      createdBy: 'user-1',
    }));
    const stored = insertOne.mock.calls[0][0];
    expect(stored.householdId).not.toBe(OTHER_HOUSEHOLD);
    expect(stored.isAdmin).toBeUndefined();
    expect(stored.emailVerified).toBeUndefined();
    expect(stored.permissions).not.toContain('health');
  });

  it('scopes revocation to the authorised household even when another id is supplied', async () => {
    mocks.requireHousehold.mockResolvedValue(membership('admin', ['shopping', 'admin']));
    const updateOne = vi.fn().mockResolvedValue({ matchedCount: 0 });
    mocks.getDatabase.mockResolvedValue({
      collection: vi.fn(() => ({ updateOne })),
    });

    const response = await DELETE(request('DELETE', { id: OTHER_HOUSEHOLD }));

    expect(response.status).toBe(404);
    expect(updateOne).toHaveBeenCalledWith(
      { _id: OTHER_HOUSEHOLD, householdId: HOUSEHOLD, acceptedAt: null },
      { $set: { revokedAt: expect.any(Date) } },
    );
  });
});
