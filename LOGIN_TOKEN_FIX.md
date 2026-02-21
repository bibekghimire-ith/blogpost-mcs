# Login and Token Refresh Fix Summary

## Changes Made

### 1. **Backend AuthController** - Fixed `/refresh` endpoint
**File**: `backend/src/main/java/com/newsportal/controller/AuthController.java`

**Issue**: Refresh endpoint was returning `body(null)` on errors, no error messages.

**Fix**: 
- Changed return type from `ResponseEntity<AuthResponse>` to `ResponseEntity<?>`
- Added proper error handling with `ApiResponse` objects
- Returns meaningful error messages instead of null

### 2. **Frontend apiClient.js** - Fixed token refresh interceptor
**File**: `frontend/src/utils/apiClient.js`

**Issue**: 
- Token refresh was using raw `axios.post()` instead of respecting relative URL
- Response handler didn't handle both response formats (ApiResponse vs AuthResponse)
- Could cause interceptor loops

**Fix**:
- Create separate axios instance for refresh to avoid interceptor loops
- Properly handle both response formats: `response.data.data || response.data`
- Update both `apiClient.defaults.headers` AND `originalRequest.headers` with new token

### 3. **Frontend Nginx** - Updated proxy to correct port
**File**: `frontend/nginx.conf`

**Issue**: Nginx was proxying to `http://backend:8080/api/` but backend runs on 8085

**Fix**: Updated proxy to `http://backend:8085/api/`

### 4. **Frontend API Base** - Use relative paths
**File**: `frontend/src/utils/apiClient.js` and `docker-compose.yml`

**Change**: 
- API base URL changed from `http://localhost:8085/api` to `/api` (relative)
- This ensures all requests go through nginx proxy (same-origin) → avoids CORS issues
- Nginx then proxies to backend on 8085

## How It Works Now

```
Browser (http://127.0.0.1:3000)
    ↓
Nginx (on port 3000, in frontend container)
    ↓ (proxy /api → http://backend:8085/api)
Spring Boot Backend (port 8085)
    ↓
MySQL Database
```

## Testing Steps

1. **Rebuild all services**:
```bash
sudo docker-compose down -v
sudo docker-compose up --build
```

2. **Wait for startup** (2-3 minutes first time):
```bash
# Check logs
sudo docker-compose logs -f backend mysql frontend
```

3. **Test Registration** at http://127.0.0.1:3000/register:
   - Email: testuser@test.com
   - Username: testuser
   - Password: password123
   - Confirm: password123
   - Click Register

4. **Expected Flow**:
   - ✅ Nginx proxies `/api/auth/register` to backend
   - ✅ Backend returns `AuthResponse` with tokens
   - ✅ Tokens stored in localStorage
   - ✅ Should redirect to home page

5. **Verify Login** at http://127.0.0.1:3000/login:
   - Use registered email and password
   - Should authenticate and redirect

6. **Check Logs** for errors:
```bash
# Backend logs
sudo docker-compose logs backend | grep -i error

# Frontend logs
sudo docker-compose logs frontend | grep -i error

# Full logs
sudo docker-compose logs
```

## Key Endpoints

- **Register**: POST `/api/auth/register` (no auth required)
- **Login**: POST `/api/auth/login` (no auth required)
- **Refresh**: POST `/api/auth/refresh` (requires valid refresh token in Authorization header)
- **Get Posts**: GET `/api/posts` (no auth required)
- **Get Profile**: GET `/api/users/profile` (requires valid access token)

## Debugging Tips

### If login still fails:

1. **Check response status**:
```bash
curl -X POST http://localhost:8085/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test123"}'
```

2. **Check backend logs**:
```bash
sudo docker-compose logs backend | tail -50
```

3. **Check for CORS errors** in browser DevTools (F12 → Console)

4. **Verify databases initialized**:
```bash
sudo docker exec news-portal-mysql mysql -u newsportal -pnewsportal123 news_portal_db -e "SELECT * FROM users;"
```

### If 401 errors keep appearing:

- JWT token may be expired (24 hours)
- Refresh token interceptor should auto-refresh on 401
- If refresh fails, frontend clears tokens and redirects to login
- Check backend logs for token validation errors

## Files Modified

- ✅ `backend/src/main/java/com/newsportal/controller/AuthController.java`
- ✅ `frontend/src/utils/apiClient.js`
- ✅ `frontend/nginx.conf`
- ✅ `docker-compose.yml`
- ✅ `backend/src/main/java/com/newsportal/config/WebConfig.java` (previously)
- ✅ `backend/src/main/java/com/newsportal/config/SecurityConfig.java` (previously)

## Summary

The fixes ensure:
- ✅ No CORS errors (requests go through nginx proxy)
- ✅ Proper error responses with messages
- ✅ Token refresh works automatically on 401 responses
- ✅ Both response formats (ApiResponse, AuthResponse) handled
- ✅ Login/Registration/Token operations functional
