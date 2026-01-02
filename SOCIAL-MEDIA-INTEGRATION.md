# Social Media Integration Guide

This guide explains how to integrate LinkedIn, Twitter, and Instagram into your Content Spark application.

## Overview

The integration allows you to:
- Connect your social media accounts
- Publish posts directly to platforms
- Fetch engagement metrics automatically
- Schedule posts that publish automatically

## Setup Instructions

### 1. LinkedIn Integration

**Prerequisites:**
- LinkedIn Developer Account: https://www.linkedin.com/developers/
- Create a LinkedIn App
- Get API credentials (Client ID, Client Secret)

**Steps:**

1. Go to https://www.linkedin.com/developers/apps
2. Create a new app
3. In "Auth" tab, add redirect URI: `http://localhost:4000/api/social/linkedin/callback`
4. Request required scopes: `w_member_social`, `r_liteprofile`, `r_emailaddress`
5. Copy Client ID and Client Secret to your `.env` file

**Environment Variables:**
```env
LINKEDIN_CLIENT_ID=your_client_id
LINKEDIN_CLIENT_SECRET=your_client_secret
LINKEDIN_REDIRECT_URI=http://localhost:4000/api/social/linkedin/callback
```

### 2. Twitter Integration

**Prerequisites:**
- Twitter Developer Account: https://developer.twitter.com/
- Create a Twitter App
- Get API credentials (API Key, API Secret, Bearer Token)

**Steps:**

1. Go to https://developer.twitter.com/en/portal/dashboard
2. Create a new project and app
3. Get your API keys and Bearer Token
4. Set up OAuth 2.0 with callback URL: `http://localhost:4000/api/social/twitter/callback`

**Environment Variables:**
```env
TWITTER_CLIENT_ID=your_client_id
TWITTER_CLIENT_SECRET=your_client_secret
TWITTER_REDIRECT_URI=http://localhost:4000/api/social/twitter/callback
TWITTER_BEARER_TOKEN=your_bearer_token
```

### 3. Instagram Integration

**Prerequisites:**
- Facebook Developer Account: https://developers.facebook.com/
- Create a Facebook App
- Connect Instagram Business Account
- Get Access Token

**Note:** Instagram API requires:
- Instagram Business or Creator account
- Facebook Page connected to Instagram account
- App review for production use

**Steps:**

1. Go to https://developers.facebook.com/apps/
2. Create a new app (choose "Business" type)
3. Add Instagram Product to your app
4. Connect your Instagram Business account
5. Get Page Access Token with `instagram_basic`, `instagram_content_publish`, `pages_read_engagement` permissions

**Environment Variables:**
```env
INSTAGRAM_APP_ID=your_app_id
INSTAGRAM_APP_SECRET=your_app_secret
INSTAGRAM_REDIRECT_URI=http://localhost:4000/api/social/instagram/callback
```

## API Endpoints

### Get Connected Accounts
```
GET /api/social/accounts
```
Returns list of connected social media accounts.

### Disconnect Account
```
DELETE /api/social/accounts/:id
```
Disconnects a social media account.

### Connect LinkedIn
```
POST /api/social/linkedin/callback
Body: {
  accessToken: string,
  accountId: string,
  accountName?: string,
  accountUsername?: string
}
```

### Connect Twitter
```
POST /api/social/twitter/callback
Body: {
  accessToken: string,
  accountId: string,
  accountName?: string,
  accountUsername?: string
}
```

### Connect Instagram
```
POST /api/social/instagram/callback
Body: {
  accessToken: string,
  accountId: string,
  accountName?: string,
  accountUsername?: string
}
```

### Publish Post
```
POST /api/social/publish
Body: {
  platform: 'linkedin' | 'twitter' | 'instagram',
  content: string,
  title?: string,
  accountId?: string
}
```

## OAuth Flow Implementation

For a complete OAuth implementation, you'll need to:

1. **Create OAuth Initiation Routes:**
   - Generate authorization URLs
   - Redirect users to platform login
   - Handle callbacks

2. **Store Tokens Securely:**
   - Tokens are stored encrypted in the database
   - Refresh tokens handled automatically
   - Token expiration checked before API calls

3. **Handle Token Refresh:**
   - Implement refresh token logic for each platform
   - Update tokens in database automatically

## Current Implementation Status

### ✅ Completed:
- Database models for social media accounts
- Service classes for each platform (LinkedIn, Twitter, Instagram)
- API routes for account management
- Publish endpoint for posting content
- Basic error handling

### 🔄 To Complete:
- Full OAuth 2.0 flow implementation
- Token refresh mechanisms
- Automatic posting from scheduled posts
- Engagement data fetching and storage
- UI components for connecting accounts
- Background job scheduler for publishing

## Usage Examples

### Publishing a Post

```javascript
// In your frontend or API client
const response = await fetch('/api/social/publish', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    platform: 'linkedin',
    content: 'This is my post content',
    title: 'Post Title'
  })
});
```

### Getting Connected Accounts

```javascript
const accounts = await fetch('/api/social/accounts', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
}).then(res => res.json());
```

## Next Steps

1. **Implement Full OAuth Flow:**
   - Create routes for initiating OAuth
   - Handle redirects and callbacks
   - Exchange authorization codes for tokens

2. **Add Frontend UI:**
   - Account connection page
   - Account status indicators
   - Connection/disconnection buttons

3. **Automatic Publishing:**
   - Background job scheduler (e.g., node-cron)
   - Check scheduled posts periodically
   - Publish when scheduled time arrives

4. **Engagement Tracking:**
   - Scheduled jobs to fetch engagement data
   - Store engagement metrics in database
   - Update analytics automatically

## Important Notes

- **API Rate Limits:** Each platform has rate limits. Implement proper rate limiting and error handling.
- **Token Security:** Store tokens securely. Consider encryption at rest.
- **Production Ready:** For production, you need:
  - Proper OAuth flow implementation
  - App review approval (especially for Instagram)
  - HTTPS endpoints for callbacks
  - Error monitoring and logging

## Troubleshooting

**"Account not connected" error:**
- Make sure you've connected the account first
- Check if account is active in database
- Verify access token is valid

**"Token expired" error:**
- Implement token refresh logic
- Re-authenticate user if refresh fails

**API Errors:**
- Check API credentials in .env
- Verify app permissions and scopes
- Review platform-specific API documentation



