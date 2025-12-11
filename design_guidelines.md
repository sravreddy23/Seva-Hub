# Design Guidelines: Organ Donation & Volunteer Platform

## Design Approach

**Selected Approach:** Design System Foundation with Healthcare/Social Impact References

This platform requires the trustworthiness and clarity of healthcare applications combined with the warmth of social impact platforms. Drawing inspiration from established blood donation platforms, healthcare portals, and social good applications while maintaining clean, accessible design principles.

**Key Design Principles:**
- Trust through clarity and professionalism
- Warmth balanced with medical credibility
- Efficient task completion for urgent needs
- Clear status communication for life-critical matching

---

## Core Design Elements

### A. Typography

**Font Families:**
- Primary: Inter or System UI Stack (clean, highly readable)
- Accent: Default to primary for consistency

**Hierarchy:**
- Hero Headlines: text-5xl md:text-6xl font-bold
- Section Headers: text-3xl md:text-4xl font-semibold
- Card/Component Titles: text-xl md:text-2xl font-semibold
- Body Text: text-base leading-relaxed
- Labels/Meta: text-sm font-medium
- Small Print/Disclaimers: text-xs

### B. Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24
- Form fields: gap-6 between fields, gap-4 within field groups
- Section padding: py-16 md:py-24
- Card padding: p-6 md:p-8
- Component spacing: space-y-8 for vertical stacks

**Grid Structure:**
- Max container: max-w-7xl mx-auto px-4
- Forms: max-w-2xl mx-auto (focused single column)
- Dashboards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for cards
- Feature sections: grid-cols-1 md:grid-cols-2 for two-column layouts

### C. Component Library

**Navigation:**
- Fixed top navigation with logo left, auth/profile right
- Dashboard: Side navigation (hidden on mobile, drawer pattern) with main content area
- Breadcrumbs for nested dashboard sections

**Forms:**
- Single column layout with clear field grouping
- Floating labels or top-aligned labels with helper text below
- Prominent submit buttons (w-full on mobile, auto on desktop)
- Multi-step forms with clear progress indicators (stepper component)
- Radio button cards for role selection (large, clickable cards with icons)
- File upload areas with drag-drop visual feedback

**Dashboard Components:**
- Stat cards: Grid layout with icon, large number, label, trend indicator
- Alert cards: Prominent with status badge, timestamp, action buttons
- Event lists: Timeline-style with date markers, status pills
- Empty states: Centered with icon, message, and call-to-action

**Alerts/Notifications:**
- Toast notifications: Top-right, auto-dismiss for success/info
- Inline alerts: Full-width banners for important system messages
- Badge indicators: Notification counts on navigation items

**Data Display:**
- Tables: Striped rows, sticky headers for dashboard lists
- Status badges: Rounded pills with distinct states (pending/active/completed/urgent)
- Profile cards: Avatar, name, contact info in horizontal layout

**Modals/Overlays:**
- Confirmation dialogs: Centered, max-w-md with clear action buttons
- Detail views: Slide-over panels for viewing donor/volunteer profiles

### D. Animations

Use sparingly:
- Button hover: subtle scale transform
- Card hover: light shadow elevation
- Form transitions: smooth slide-in for multi-step forms
- Loading states: Skeleton screens for dashboard data

---

## Page-Specific Layouts

### Landing/Marketing Page
**Hero Section (h-screen):**
- Full-height split design: Left side with headline, subheading, dual CTA buttons (Register/Login); Right side with hero image showing diverse people helping each other
- Headline emphasizes life-saving impact
- Background: Soft gradient overlay on image

**How It Works (3-column grid on desktop):**
- Icon cards explaining: Register → Choose Role → Get Matched → Save Lives
- Each card: Large icon, title, 2-3 sentence description

**Impact Statistics (4-column grid):**
- Large numbers: Lives saved, Active volunteers, Successful matches, Cities covered
- Centered layout with animated counters

**Dual Path Section (2-column split):**
- Side-by-side cards: "I Want to Help" vs "I Need Help"
- Each with icon, description, and CTA button

**Trust Indicators:**
- Partner logos, security badges, testimonial quotes with photos

**Footer:**
- Multi-column with: Quick Links, Contact Info, Legal, Social Media
- Newsletter signup

### Authentication Pages
- Centered card (max-w-md) on subtle background
- Logo at top
- Clear form with social login options (if using Replit Auth)
- OTP verification: Large input fields for 6-digit code

### Dashboard Layout
**Structure:**
- Top bar: Logo, page title, notifications bell, user avatar
- Left sidebar (collapsible): Navigation items with icons
- Main content area: Page header with actions, then content grid

**Volunteer Dashboard:**
- Top row: 4 stat cards (Events Completed, Hours Contributed, Upcoming Events, Active Alerts)
- Alert feed: Card list with urgent badge, location, time posted, "Respond" button
- Calendar widget showing upcoming volunteer events

**Donor Dashboard:**
- Similar structure with relevant metrics (Donations Made, Pending Requests, etc.)
- Eligibility status card (prominent, shows next available donation date)

**Needy Dashboard:**
- Request status cards showing submitted needs with match progress
- Matched volunteers/donors list with contact information
- "Submit New Request" prominent CTA

### Forms (Volunteer/Donor/Needy)
- Progress stepper at top for multi-step flows
- Grouped fields with section headers
- Emergency contact fields in separate card/section
- Government ID upload with preview
- Clear validation messages inline
- Sticky footer with Back/Next/Submit buttons

---

## Images

**Hero Image (Landing Page):**
Description: Diverse group of people in medical/volunteer context - showing compassion and community. Could include someone donating blood, volunteers helping, or hands joined together. Professional photography with warm lighting.
Placement: Right half of hero section (50% width on desktop), full-width background on mobile with text overlay

**Trust/Testimonial Photos:**
Description: Real-looking profile photos of volunteers and donors (use placeholder services)
Placement: Testimonial section, small circular avatars (64x64px)

**Empty State Illustrations:**
Description: Friendly, simple line illustrations for empty dashboards
Placement: Center of dashboard when no alerts/events exist

---

## Key UX Patterns

- **Role Selection:** Large card-based selection immediately after login (not buried in settings)
- **Emergency Urgency:** Use visual hierarchy (red accent, larger text, "URGENT" badges) for time-sensitive donor/volunteer needs
- **Privacy Indicators:** Show what information is shared with matched users vs kept private
- **Confirmation Flows:** Two-step confirmation for responding to alerts or submitting donation offers
- **Location Matching:** Map visualization showing proximity of matches (optional enhancement)
- **Responsive Behavior:** Stack all multi-column layouts to single column on mobile, prioritize CTA visibility

This design balances professional healthcare credibility with the warmth of community-driven social impact, ensuring users feel both secure and motivated to participate in life-saving activities.