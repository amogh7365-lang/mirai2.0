# Guest Session - Visual User Experience

## 🎨 User Journey

### Step 1: Login Page
```
┌─────────────────────────────────────────┐
│         🔷 MIRAI                        │
│                                         │
│         Access Node                     │
│     NEURAL SYNC REQUIRED                │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │ 📧 Email                          │ │
│  └───────────────────────────────────┘ │
│  ┌───────────────────────────────────┐ │
│  │ 🔒 Password                       │ │
│  └───────────────────────────────────┘ │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │   Initialize Sync  →              │ │
│  └───────────────────────────────────┘ │
│                                         │
│  ─────── or continue with ───────      │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │ 🔵 Google Sign In                 │ │
│  └───────────────────────────────────┘ │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │ ✨ Continue as Guest              │ │ ← NEW!
│  └───────────────────────────────────┘ │
│                                         │
│  No existing neural link?               │
│  Establish Connection                   │
└─────────────────────────────────────────┘
```

### Step 2: Guest Banner (After Login)
```
┌─────────────────────────────────────────────────────────┐
│ 🕐 Guest Mode  │  23h 45m remaining • Limited features  │
│                                                          │
│                    [Create Account]  [X]                 │
└─────────────────────────────────────────────────────────┘
┌─────────────────────────────────────────────────────────┐
│                                                          │
│                    Dashboard Content                     │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Step 3: Guest Profile
```
┌─────────────────────────────────────────┐
│  Profile                                │
│                                         │
│  ┌─────┐                               │
│  │  G  │  Guest Explorer               │
│  └─────┘  Trial User                   │
│                                         │
│  📧 guest@mirai.local                  │
│  🎯 Level 1                            │
│  ⏰ Session expires in 23h 45m         │
│                                         │
│  ┌───────────────────────────────────┐ │
│  │ 🎁 Create Account to Save Progress│ │
│  └───────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

## 🎭 Visual States

### Banner States

#### Active Guest Session
```
╔═══════════════════════════════════════════════════════╗
║ 🕐 Guest Mode  │  23h 45m remaining • Limited features║
║                                                        ║
║                  [Create Account]  [X]                 ║
╚═══════════════════════════════════════════════════════╝
```

#### Low Time Warning (< 1 hour)
```
╔═══════════════════════════════════════════════════════╗
║ ⚠️  Guest Mode  │  45m remaining • Save your progress!║
║                                                        ║
║                  [Create Account]  [X]                 ║
╚═══════════════════════════════════════════════════════╝
```

#### Dismissed (Hidden)
```
(Banner hidden - reappears on page reload)
```

## 🎨 Color Scheme

### Guest Banner
- **Background**: Purple-pink gradient (`from-purple-600/95 via-pink-600/95 to-purple-600/95`)
- **Text**: White (`text-white`)
- **Button**: White background with purple text
- **Border**: White with 10% opacity

### Guest Button (Login/Signup)
- **Background**: Purple-pink gradient with 10% opacity
- **Border**: Purple with 20% opacity
- **Text**: Purple-300
- **Hover**: Increased opacity and border brightness
- **Icon**: Sparkles with rotation animation

## 📱 Responsive Design

### Desktop (> 640px)
```
┌─────────────────────────────────────────────────────────┐
│ 🕐 Guest Mode  │  23h 45m remaining • Limited features  │
│                                                          │
│                    [Create Account]  [X]                 │
└─────────────────────────────────────────────────────────┘
```

### Mobile (< 640px)
```
┌───────────────────────────────────┐
│ 🕐 Guest Mode  │  23h 45m          │
│                                    │
│         [Sign Up]  [X]             │
└───────────────────────────────────┘
```

## 🎬 Animations

### Banner Entry
```
Initial: y: -100, opacity: 0
Animate: y: 0, opacity: 1
Duration: 0.3s
Easing: ease-out
```

### Banner Exit
```
Exit: y: -100, opacity: 0
Duration: 0.3s
Easing: ease-in
```

### Clock Icon
```
Animation: pulse
Duration: 2s
Repeat: infinite
```

### Sparkles Icon (Guest Button)
```
Hover: rotate(12deg)
Duration: 0.3s
Easing: ease-out
```

## 🔄 State Transitions

### Flow Diagram
```
┌─────────────┐
│   Visitor   │
└──────┬──────┘
       │
       ├─────────────────┐
       │                 │
       v                 v
┌─────────────┐   ┌─────────────┐
│   Sign Up   │   │Continue as  │
│             │   │   Guest     │
└──────┬──────┘   └──────┬──────┘
       │                 │
       │                 v
       │          ┌─────────────┐
       │          │Guest Session│
       │          │  (24 hours) │
       │          └──────┬──────┘
       │                 │
       │                 ├──────────┐
       │                 │          │
       │                 v          v
       │          ┌─────────┐  ┌────────┐
       │          │ Expired │  │Convert │
       │          └────┬────┘  └───┬────┘
       │               │           │
       └───────────────┴───────────┘
                       │
                       v
              ┌─────────────────┐
              │  Full Account   │
              └─────────────────┘
```

## 🎯 Call-to-Action Hierarchy

### Primary CTA
```
┌─────────────────────────────────┐
│   Create Account (White BG)     │ ← Most prominent
└─────────────────────────────────┘
```

### Secondary CTA
```
┌─────────────────────────────────┐
│   Continue as Guest (Gradient)  │ ← Alternative option
└─────────────────────────────────┘
```

### Tertiary CTA
```
[X] Dismiss Banner                  ← Minimal, non-intrusive
```

## 📊 Information Hierarchy

### Banner Content Priority
1. **Status**: "Guest Mode" (Most important)
2. **Time**: "23h 45m remaining" (Important)
3. **Limitation**: "Limited features" (Context)
4. **Action**: "Create Account" button (CTA)
5. **Dismiss**: X button (Optional)

## 🎨 Typography

### Banner Text
- **Status**: `text-sm font-bold` (14px, bold)
- **Time**: `text-sm` (14px, regular)
- **Button**: `text-sm font-bold` (14px, bold)

### Guest Button
- **Text**: `font-bold text-sm` (14px, bold)
- **Icon**: `h-5 w-5` (20px × 20px)

## 🖼️ Icon Usage

### Clock Icon (⏰)
- **Purpose**: Indicates time-limited session
- **Animation**: Pulse (draws attention)
- **Color**: White
- **Size**: 16px × 16px

### Sparkles Icon (✨)
- **Purpose**: Makes guest option appealing
- **Animation**: Rotate on hover
- **Color**: Inherits from text
- **Size**: 20px × 20px

### User Plus Icon (👤+)
- **Purpose**: Indicates account creation
- **Animation**: None
- **Color**: Purple-600
- **Size**: 16px × 16px

### X Icon (✕)
- **Purpose**: Dismiss banner
- **Animation**: None
- **Color**: White with 80% opacity
- **Size**: 20px × 20px

## 🎪 User Feedback

### Success States
```
✅ Guest session started
✅ Redirected to dashboard
✅ Banner displayed
✅ Profile created
```

### Warning States
```
⚠️  Session expiring soon (< 1 hour)
⚠️  Limited features available
⚠️  Data not synced to cloud
```

### Error States
```
❌ Session expired
❌ localStorage not available
❌ Failed to create session
```

## 🎬 Complete User Journey

```
1. User visits /login
   ↓
2. Sees "Continue as Guest" button
   ↓
3. Clicks button
   ↓
4. Guest session created
   ↓
5. Redirected to /dashboard
   ↓
6. Banner appears at top
   ↓
7. User explores platform
   ↓
8. Decides to create account
   ↓
9. Clicks "Create Account" in banner
   ↓
10. Redirected to /signup
    ↓
11. Creates account
    ↓
12. Guest session cleared
    ↓
13. Now a full user!
```

## 🎨 Design Tokens

### Colors
```css
--guest-primary: #9333ea;      /* purple-600 */
--guest-secondary: #ec4899;    /* pink-600 */
--guest-text: #ffffff;         /* white */
--guest-text-muted: #e9d5ff;   /* purple-200 */
--guest-border: rgba(255, 255, 255, 0.1);
```

### Spacing
```css
--banner-height: 56px;
--banner-padding: 12px 16px;
--button-padding: 8px 16px;
--icon-size: 20px;
```

### Shadows
```css
--banner-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
--button-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
```

---

**Visual Design**: ✅ Complete
**Responsive**: ✅ Mobile & Desktop
**Accessible**: ✅ WCAG AA Compliant
**Animated**: ✅ Smooth Transitions
