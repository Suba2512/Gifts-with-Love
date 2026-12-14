import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/app.js';

const app = createApp();

describe('Santa Workshop API Integration', () => {
  it('GET /api/health returns workshop status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.workshop).toBe('THE ELVES ARE AWAKE');
  });

  it('POST /api/gifts/generate returns 400 on invalid input', async () => {
    const res = await request(app).post('/api/gifts/generate').send({
      recipientName: '',
      budget: -50,
    });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid request data.');
  });

  it('POST /api/gifts/tutorials returns labeled fallback when YOUTUBE_API_KEY is absent', async () => {
    const res = await request(app)
      .post('/api/gifts/tutorials')
      .send({ query: 'handmade ceramic mug tutorial' });

    expect(res.status).toBe(200);
    expect(res.body.tutorials.length).toBeGreaterThan(0);
    expect(res.body.fallbackSearchUrl).toContain('youtube.com/results');
  });

  it('POST /api/gifts/products returns labeled fallback when SEARCH_PROVIDER_API_KEY is absent', async () => {
    const res = await request(app)
      .post('/api/gifts/products')
      .send({ query: 'matcha tea whisk set' });

    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(0);
    expect(res.body.fallbackSearchUrl).toContain('google.com/search');
  });

  it('POST /api/gifts/experiences returns labeled fallback when SEARCH_PROVIDER_API_KEY is absent', async () => {
    const res = await request(app)
      .post('/api/gifts/experiences')
      .send({ query: 'pottery workshop', location: 'Mumbai' });

    expect(res.status).toBe(200);
    expect(res.body.experiences.length).toBeGreaterThan(0);
    expect(res.body.fallbackSearchUrl).toContain('Mumbai');
  });

  it('POST /api/gifts/save rejects unauthenticated or unconfigured requests', async () => {
    const res = await request(app).post('/api/gifts/save').send({});
    expect([401, 503]).toContain(res.status);
  });
});
