/**
 * Cache header for the read-only event/venue/genre API. The data changes at
 * most when a new scrape is deployed (or the scraper writes to the DB), so a
 * few minutes of browser caching is safe, and a stale copy may be served while
 * it revalidates in the background.
 */
export const API_CACHE_CONTROL = 'public, max-age=300, stale-while-revalidate=3600'
