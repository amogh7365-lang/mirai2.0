# Guest Session Feature

## Overview

The guest session feature allows users to try Mirai without creating an account. Guest sessions are stored locally in the browser and expire after 24 hours.

## Features

### ✅ What's Included

- **Instant Access**: No signup required - click "Continue as Guest" to start
- **24-Hour Trial**: Full access to the platform for 24 hours
- **Local Storage**: Session data stored in browser localStorage
- **Profile Creation**: Automatic guest profile with random avatar color
- **Easy Conversion**: One-click upgrade to full account

### 🎯 User Experience

1. **Entry Points**:
   - Login page: "Continue as Guest" button
   - Signup page: "Try as Guest" button

2. **Guest Banner**:
   - Shows at top of screen when in guest mode
   - Displays time remaining in session
   - "Create Account" button for easy conversion
   - Dismissible (but reappears on page reload)

3. **Session Management**:
   - Automatically loads existing guest session on return
   - Expires after 24 hours
   - Can be manually ended via logout

## Technical Implementation

### Files Created

1. **`src/lib/guestSession.ts`**
   - Core guest session management
   - Functions: create, get, clear, update
   - Time tracking and formatting

2. **`src/components/auth/GuestBanner.tsx`**
   - Visual indicator for guest users
   - Time remaining display
   - Conversion CTA

3. **Updated Files**:
   - `src/components/auth/AuthContext.tsx` - Added guest session support
   - `src/app/login/page.tsx` - Added guest button
   - `src/app/signup/page.tsx` - Added guest button
   - `src/app/layout.tsx` - Added GuestBanner component

### API Reference

#### `createGuestSession()`
Creates a new guest session with a unique ID and profile.

```typescript
const session = createGuestSession();
// Returns: GuestSession object
```

#### `getGuestSession()`
Retrieves existing guest session if valid (not expired).

```typescript
const session = getGuestSession();
// Returns: GuestSession | null
```

#### `clearGuestSession()`
Removes guest session from localStorage.

```typescript
clearGuestSession();
```

#### `updateGuestProfile(updates)`
Updates guest profile with new data.

```typescript
updateGuestProfile({
  displayName: 'New Name',
  bio: 'Updated bio'
});
```

#### `formatGuestSessionTimeRemaining()`
Returns human-readable time remaining.

```typescript
const timeLeft = formatGuestSessionTimeRemaining();
// Returns: "23h 45m remaining" or "45m remaining"
```

### AuthContext Integration

New properties and methods added to `AuthContext`:

```typescript
interface AuthContextType {
  // ... existing properties
  isGuest: boolean;
  guestSession: GuestSession | null;
  startGuestSession: () => void;
  convertGuestToUser: () => void;
}
```

**Usage Example**:

```typescript
const { isGuest, startGuestSession, convertGuestToUser } = useAuth();

// Start guest session
<button onClick={startGuestSession}>
  Continue as Guest
</button>

// Convert to full account
{isGuest && (
  <button onClick={convertGuestToUser}>
    Create Account
  </button>
)}
```

## User Flow

### Starting Guest Session

```
User clicks "Continue as Guest"
  ↓
createGuestSession() called
  ↓
Profile created with:
  - Unique guest ID
  - Random avatar color
  - 24-hour expiry
  ↓
Saved to localStorage
  ↓
Redirected to /dashboard
  ↓
Guest banner appears
```

### Returning Guest User

```
User returns to site
  ↓
AuthContext checks localStorage
  ↓
getGuestSession() called
  ↓
If valid (not expired):
  - Load guest profile
  - Continue session
  ↓
If expired:
  - Clear session
  - Show login/signup
```

### Converting to Full Account

```
User clicks "Create Account"
  ↓
convertGuestToUser() called
  ↓
Guest session cleared
  ↓
Redirected to /signup
  ↓
User creates account
  ↓
Guest data can be migrated (optional)
```

## Limitations

### Guest Mode Restrictions

- **No Cloud Sync**: Data only stored locally
- **24-Hour Limit**: Session expires after 1 day
- **Browser-Specific**: Session doesn't transfer between browsers/devices
- **No Persistence**: Clearing browser data removes session
- **Limited Features**: Some features may be restricted (configurable)

### Recommended Restrictions

Consider limiting these features for guest users:

- ❌ No cloud storage/sync
- ❌ No project saving beyond 24 hours
- ❌ No collaboration features
- ❌ No API access
- ✅ Full access to interview practice
- ✅ Full access to learning resources
- ✅ Full access to UI components

## Configuration

### Adjust Session Duration

Edit `src/lib/guestSession.ts`:

```typescript
const GUEST_SESSION_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

// Change to 1 hour:
const GUEST_SESSION_EXPIRY = 60 * 60 * 1000;

// Change to 7 days:
const GUEST_SESSION_EXPIRY = 7 * 24 * 60 * 60 * 1000;
```

### Customize Guest Profile

Edit the `createGuestSession()` function:

```typescript
const guestProfile: UserProfile = {
  displayName: 'Guest Explorer', // Change default name
  title: 'Trial User',           // Change default title
  bio: 'Exploring Mirai...',     // Change default bio
  // ... other fields
};
```

### Feature Gating

Check if user is guest before allowing features:

```typescript
const { isGuest } = useAuth();

// Restrict feature
if (isGuest) {
  return <UpgradePrompt />;
}

// Or show limited version
return isGuest ? <LimitedFeature /> : <FullFeature />;
```

## Testing

### Test Guest Session

1. **Start Session**:
   ```
   - Go to /login
   - Click "Continue as Guest"
   - Verify redirect to /dashboard
   - Check banner appears
   ```

2. **Check Persistence**:
   ```
   - Refresh page
   - Verify session persists
   - Check localStorage for "mirai_guest_session"
   ```

3. **Test Expiry**:
   ```
   - Open DevTools → Application → Local Storage
   - Find "mirai_guest_session"
   - Modify "expiresAt" to past timestamp
   - Refresh page
   - Verify session cleared
   ```

4. **Test Conversion**:
   ```
   - Click "Create Account" in banner
   - Verify redirect to /signup
   - Verify guest session cleared
   ```

### Debug Commands

Open browser console:

```javascript
// Check current guest session
JSON.parse(localStorage.getItem('mirai_guest_session'))

// Clear guest session
localStorage.removeItem('mirai_guest_session')

// Manually expire session
const session = JSON.parse(localStorage.getItem('mirai_guest_session'));
session.expiresAt = Date.now() - 1000;
localStorage.setItem('mirai_guest_session', JSON.stringify(session));
```

## Analytics Tracking

Consider tracking these events:

- `guest_session_started` - User starts guest session
- `guest_session_converted` - Guest converts to full account
- `guest_session_expired` - Session expires
- `guest_feature_blocked` - Guest tries restricted feature

Example with Google Analytics:

```typescript
// In startGuestSession()
if (typeof window !== 'undefined' && window.gtag) {
  window.gtag('event', 'guest_session_started', {
    session_id: session.id
  });
}
```

## Best Practices

### 1. Clear Communication
- Always show guest status prominently
- Display time remaining
- Explain limitations upfront

### 2. Easy Conversion
- Make "Create Account" button visible
- Offer to save progress when converting
- Smooth transition from guest to user

### 3. Data Migration
- Consider saving guest work to migrate after signup
- Store in localStorage with guest ID
- Transfer to user account on conversion

### 4. Graceful Expiry
- Warn user before expiry (e.g., "1 hour remaining")
- Offer to create account before losing data
- Save work locally as backup

## Future Enhancements

### Potential Improvements

1. **Extended Trial**: Offer email-verified extended trial
2. **Progress Saving**: Save guest work for later retrieval
3. **Social Sharing**: Allow guests to share achievements
4. **Feature Unlocks**: Gamify conversion with feature reveals
5. **Session Extension**: Allow one-time extension via email

### Migration Path

```typescript
// Save guest data for migration
function saveGuestDataForMigration() {
  const session = getGuestSession();
  if (!session) return;
  
  const migrationData = {
    guestId: session.id,
    profile: session.profile,
    // Add other data to migrate
  };
  
  localStorage.setItem('mirai_migration_data', JSON.stringify(migrationData));
}

// After signup, migrate data
async function migrateGuestData(newUserId: string) {
  const data = localStorage.getItem('mirai_migration_data');
  if (!data) return;
  
  const migrationData = JSON.parse(data);
  // Transfer data to new user account
  // ...
  
  localStorage.removeItem('mirai_migration_data');
}
```

## Support

For issues or questions:
- Check browser console for errors
- Verify localStorage is enabled
- Clear browser cache if issues persist
- Check that JavaScript is enabled

---

**Status**: ✅ Fully Implemented
**Version**: 1.0.0
**Last Updated**: May 22, 2026
