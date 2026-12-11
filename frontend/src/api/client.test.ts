import { describe, expect, it, vi } from 'vitest';
import { ApiClient, ApiError, toQueryString } from './client';

const jsonResponse = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

describe('ApiClient', () => {
  it('sends JSON with the bearer token and parses the response', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, { ok: true }));
    const client = new ApiClient({ baseUrl: '/api', getToken: () => 'tok', fetchImpl: fetchMock });

    const result = await client.post('/things', { a: 1 });

    expect(result).toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe('/api/things');
    expect(init.method).toBe('POST');
    expect(init.body).toBe('{"a":1}');
    expect(init.headers.Authorization).toBe('Bearer tok');
    expect(init.headers['Content-Type']).toBe('application/json');
  });

  it('omits the Authorization header when there is no token', async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(200, []));
    const client = new ApiClient({ baseUrl: '', getToken: () => null, fetchImpl: fetchMock });

    await client.get('/x');

    expect(fetchMock.mock.calls[0]![1].headers.Authorization).toBeUndefined();
  });

  it('turns error responses into ApiError with the server message', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse(422, { error: 'Only 2 seats available', code: 'BUSINESS_RULE_VIOLATION' }));
    const client = new ApiClient({ baseUrl: '', getToken: () => null, fetchImpl: fetchMock });

    const error = await client.post('/book', {}).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 422, message: 'Only 2 seats available', code: 'BUSINESS_RULE_VIOLATION' });
  });

  it('calls onUnauthorized for 401 responses', async () => {
    const onUnauthorized = vi.fn();
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(401, { error: 'Invalid or expired token' }));
    const client = new ApiClient({ baseUrl: '', getToken: () => 't', fetchImpl: fetchMock, onUnauthorized });

    await expect(client.get('/me')).rejects.toThrow('Invalid or expired token');
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('resolves undefined for 204 No Content', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    const client = new ApiClient({ baseUrl: '', getToken: () => 't', fetchImpl: fetchMock });

    await expect(client.delete('/events/1')).resolves.toBeUndefined();
  });

  it('reports network failures as a friendly ApiError', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    const client = new ApiClient({ baseUrl: '', getToken: () => null, fetchImpl: fetchMock });

    await expect(client.get('/x')).rejects.toMatchObject({ status: 0, message: expect.stringMatching(/server/i) });
  });
});

describe('toQueryString', () => {
  it('skips empty values and encodes the rest', () => {
    expect(toQueryString({ name: 'rock & roll', venue: '', minPrice: '10', category: undefined })).toBe(
      '?name=rock+%26+roll&minPrice=10',
    );
  });

  it('returns an empty string when nothing is set', () => {
    expect(toQueryString({ name: '  ' })).toBe('');
  });
});
