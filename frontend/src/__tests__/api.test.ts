import { describe, it, expect, beforeEach } from 'vitest';
import { AxiosHeaders } from 'axios';
import { apiClient } from '../lib/api';

describe('API Client Configuration & Interceptors', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('configures default JSON content type and reasonable timeout', () => {
    expect(apiClient.defaults.headers['Content-Type']).toBe('application/json');
    expect(apiClient.defaults.timeout).toBe(45000);
  });

  it('attaches X-Request-ID to outgoing requests', async () => {
    // @ts-expect-error accessing internal interceptors list for testing
    const requestInterceptor = apiClient.interceptors.request.handlers[0].fulfilled;
    
    const config = await requestInterceptor({
      headers: new AxiosHeaders(),
    });

    const requestId = config.headers.get('X-Request-ID');
    expect(requestId).toBeDefined();
    expect(typeof requestId).toBe('string');
  });

  it('attaches Authorization bearer header when token is stored', async () => {
    localStorage.setItem('md_access_token', 'test-atelier-jwt-token');

    // @ts-expect-error accessing internal interceptors list for testing
    const requestInterceptor = apiClient.interceptors.request.handlers[0].fulfilled;

    const config = await requestInterceptor({
      headers: new AxiosHeaders(),
    });

    expect(config.headers.get('Authorization')).toBe('Bearer test-atelier-jwt-token');
  });
});
