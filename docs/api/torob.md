# Torob API

### POST /torob/v3/products

**Torob Products — Page**

Torob product API v3 (Torob-Sync product_api_v3.md). @Public — authenticated by Torob's EdDSA JWT in X-Torob-Token (aud must equal TOROB_API_AUDIENCE; unset → 503). Body parsed by parseTorobRequest (torob.schemas.ts); invalid → 400 { error }, bad token → 401 { error }. Response: { api_version: 'torob_api_v3', current_page?, total, max_pages, next_cursor, products: [{ page_unique (product id), page_url, product_group_id, title, subtitle?, current_price, availability, category_name?, image_links[], short_desc?, spec{}, date_added, date_updated }] } — 100 per page. Only Torob can mint a valid token, so locally expect 401/503.

- auth: (inherits collection default: Bearer {{accessToken}})

```json
{"page": 1, "sort": "date_added_desc"}
```

### POST /torob/v3/products

**Torob Products — Cursor**

Torob product API v3 (Torob-Sync product_api_v3.md). @Public — authenticated by Torob's EdDSA JWT in X-Torob-Token (aud must equal TOROB_API_AUDIENCE; unset → 503). Body parsed by parseTorobRequest (torob.schemas.ts); invalid → 400 { error }, bad token → 401 { error }. Response: { api_version: 'torob_api_v3', current_page?, total, max_pages, next_cursor, products: [{ page_unique (product id), page_url, product_group_id, title, subtitle?, current_price, availability, category_name?, image_links[], short_desc?, spec{}, date_added, date_updated }] } — 100 per page. Only Torob can mint a valid token, so locally expect 401/503. Send the response's next_cursor back as cursor; null = last page.

- auth: (inherits collection default: Bearer {{accessToken}})

```json
{"sort": "product_id_desc"}
```

### POST /torob/v3/products

**Torob Products — By URL**

Torob product API v3 (Torob-Sync product_api_v3.md). @Public — authenticated by Torob's EdDSA JWT in X-Torob-Token (aud must equal TOROB_API_AUDIENCE; unset → 503). Body parsed by parseTorobRequest (torob.schemas.ts); invalid → 400 { error }, bad token → 401 { error }. Response: { api_version: 'torob_api_v3', current_page?, total, max_pages, next_cursor, products: [{ page_unique (product id), page_url, product_group_id, title, subtitle?, current_price, availability, category_name?, image_links[], short_desc?, spec{}, date_added, date_updated }] } — 100 per page. Only Torob can mint a valid token, so locally expect 401/503. Removed/hidden products → products: [].

- auth: (inherits collection default: Bearer {{accessToken}})

```json
{"page_urls": ["http://localhost:3000/products/{{productSlug}}"]}
```

### POST /torob/v3/products

**Torob Products — By Unique**

Torob product API v3 (Torob-Sync product_api_v3.md). @Public — authenticated by Torob's EdDSA JWT in X-Torob-Token (aud must equal TOROB_API_AUDIENCE; unset → 503). Body parsed by parseTorobRequest (torob.schemas.ts); invalid → 400 { error }, bad token → 401 { error }. Response: { api_version: 'torob_api_v3', current_page?, total, max_pages, next_cursor, products: [{ page_unique (product id), page_url, product_group_id, title, subtitle?, current_price, availability, category_name?, image_links[], short_desc?, spec{}, date_added, date_updated }] } — 100 per page. Only Torob can mint a valid token, so locally expect 401/503.

- auth: (inherits collection default: Bearer {{accessToken}})

```json
{"page_uniques": ["{{productId}}"]}
```
