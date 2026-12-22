# Claude Code --- Oasium Wellness

## Mission

Build **Oasium Wellness**, a polished, production-minded full-stack
website and booking platform for a fictional premium wellness studio in
Bali.

The project combines: 1. A high-end public-facing website that
communicates the studio's atmosphere and converts visitors into
bookings. 2. A customer area for managing reservations. 3. A staff area
for instructors and therapists. 4. An administration dashboard for
managing the studio's operations.

Work directly in the existing repository. Before making changes, inspect
the project structure, existing dependencies, conventions, and current
implementation. Reuse and improve what is already there rather than
replacing working code unnecessarily.

Do not stop after producing a plan or mockup. Implement the application
in coherent stages, verify the result, and keep the code maintainable.

------------------------------------------------------------------------

# 1. Brand and creative direction

## Brand

**Name:** Oasium Wellness\
**Tagline:** Move. Breathe. Restore.\
**Location:** Bali, Indonesia (fictional studio)\
**Positioning:** Organic luxury, calm, intimate, refined, contemporary
wellness.

Oasium is a premium wellness studio offering yoga, meditation, massage,
pilates, fitness and multi-day wellness retreats.

## Essential visual reference

Use the reference image supplied with this task as the primary visual
direction. If it is available in the repository, inspect it. Otherwise,
ask for it or use the attached image as the visual reference.

The reference has: - Warm, muted, earthy neutrals. - A large warm ivory
/ off-white central canvas. - Taupe, mushroom, clay and cocoa-brown
surroundings. - Soft, low-contrast photography. - Elegant editorial
composition. - Fine, understated typography. - A luxury spa / boutique
wellness feeling. - Generous negative space and restrained visual
elements.

**Important: do not use green as the dominant brand color.** Green may
appear only as a very subtle secondary accent, if needed. The visual
identity must be based on warm neutrals, not the usual green wellness
aesthetic.

## Color palette

Use these colors as the initial design tokens. Keep them centralized so
they can be adjusted consistently.

  -----------------------------------------------------------------------
  Token                   Hex                     Intended use
  ----------------------- ----------------------- -----------------------
  `--color-ivory`         `#F4F0EB`               Main page and content
                                                  backgrounds

  `--color-cream`         `#FAF8F5`               Cards, elevated
                                                  surfaces, forms

  `--color-sand`          `#E6DDD3`               Secondary backgrounds
                                                  and subtle panels

  `--color-taupe`         `#B6A696`               Borders, muted accents,
                                                  secondary UI

  `--color-mushroom`      `#8F7D6F`               Secondary text and
                                                  restrained accents

  `--color-clay`          `#A77F68`               Small highlights and
                                                  selected states

  `--color-cocoa`         `#59483F`               Strong text, dark
                                                  surfaces and footer

  `--color-espresso`      `#302722`               Main typography and
                                                  high-contrast elements

  `--color-white`         `#FFFFFF`               Text on dark surfaces
                                                  and occasional contrast
  -----------------------------------------------------------------------

Suggested usage ratio: - 55% ivory / cream - 20% sand - 12% taupe /
mushroom - 8% cocoa / espresso - 5% clay accents

Avoid large saturated areas, bright colors, vivid gradients, neon colors
and generic green wellness palettes. Maintain accessible text contrast
even within the muted palette.

## Typography

Use an elegant editorial pairing: - Headings: a refined high-contrast
serif (for example, Cormorant Garamond, Playfair Display or an
equivalent available font). - Body and interface: a clean, understated
sans-serif (for example, DM Sans, Inter or an equivalent).

Typography should feel sophisticated, light and editorial: - Large serif
hero headlines. - Carefully controlled letter spacing for small
uppercase labels. - Comfortable body line-height. - Avoid heavy bold
typography and oversized UI labels. - Use italic serif emphasis
sparingly.

## Layout and imagery

-   Use large, atmospheric photography: warm interiors, natural stone,
    linen, wood, candles, soft daylight, spa treatments, yoga spaces and
    calm human moments.
-   Images should feel editorial and authentic, not like generic
    corporate stock photos.
-   Use generous whitespace and asymmetrical image layouts where
    appropriate.
-   Prefer restrained borders, subtle shadows and soft corners over
    excessive rounded cards.
-   Avoid dashboard-style UI on the public website.
-   Keep booking flows highly usable even when the visual language is
    editorial.
-   Use subtle transitions and micro-interactions; no distracting
    animation.

The result should resemble a high-end boutique spa / wellness editorial
website, not a generic fitness app.

------------------------------------------------------------------------

# 2. Product scope

Oasium Wellness is a **studio**, not a hotel or resort. Do not make
accommodation a core feature. Retreats are programs and experiences
organized by the studio; they do not imply that Oasium owns
accommodation.

The studio offers:

### Activities

-   Yoga
-   Meditation
-   Massage & Wellness
-   Pilates
-   Fitness & Movement

Activities should be data-driven and manageable through the admin
dashboard.

### Booking types

1.  **Group classes** --- book a place in a scheduled class with a
    limited capacity.
2.  **Individual treatments or sessions** --- book a service with a
    qualified instructor or therapist.
3.  **Scheduled retreats** --- book a place in a predefined program with
    fixed dates and limited capacity.
4.  **Custom retreats** --- submit a request for a personalized wellness
    program; an administrator reviews it and follows up with a quote or
    confirmation.

### Staff assignment

Support both: - Customer-selected staff member, where the customer
chooses from qualified and available people. - Automatic assignment,
where the system chooses a qualified and available person.

The administrator must be able to override an assignment.

------------------------------------------------------------------------

# 3. Public website

Build a responsive, polished public website in English.

## Main navigation

-   Home
-   The Studio
-   Activities
-   Retreats
-   Our Team
-   Contact
-   Book a Session (primary CTA)

Keep navigation elegant and minimal. On mobile, provide a clear
accessible menu.

## Homepage

Create a strong editorial homepage with the following sections:

1.  **Hero**
    -   Full-width or immersive warm wellness photography.
    -   Brand name and concise headline, such as "A softer way to
        reconnect."
    -   Supporting line describing movement, mindfulness and
        restoration.
    -   Primary CTA: "Explore Experiences".
    -   Secondary CTA: "Book a Session".
2.  **Introduction**
    -   Short brand statement about slowing down, reconnecting and
        feeling well.
    -   Editorial typography and generous whitespace.
3.  **Activities**
    -   Feature the five main categories: Yoga, Meditation, Massage,
        Pilates and Fitness.
    -   Each category links to its detail page.
    -   Use image-led layouts, not generic icon cards.
4.  **Featured classes**
    -   Display a small selection of upcoming bookable sessions.
    -   Show title, instructor, date/time, duration, price and remaining
        capacity where appropriate.
    -   CTA to book.
5.  **The studio**
    -   Photography and short presentation of the space, atmosphere and
        philosophy.
6.  **Our team**
    -   Introduce selected instructors and therapists.
    -   Link to individual profiles.
7.  **Retreats**
    -   Feature upcoming scheduled retreats and custom retreat offering.
8.  **Testimonials**
    -   Use clearly marked demo content until real reviews exist. Never
        imply that fictional reviews are verified.
9.  **Visit / contact**
    -   Location information, opening hours, contact details and map
        placeholder or configured map integration.
10. **Footer**

-   Navigation, contact, social links, policies and newsletter signup if
    implemented.

## Activity listing and detail pages

Create: - An overview page with category filters. - A dedicated detail
page for each activity or service.

Each activity should support: - Name and category. - Description. -
Images. - Duration. - Price. - Level, if relevant. - Group or individual
format. - Capacity for group classes. - Qualified staff members. -
Upcoming sessions or available appointment slots. - Booking CTA.

Seed the catalog with realistic sample activities: - Hatha Yoga -
Vinyasa Flow - Yin Yoga - Guided Meditation - Mindfulness - Relaxing
Massage - Deep Tissue Massage - Mat Pilates - Pilates Flow - Mobility &
Stretching - Functional Movement

Make it easy for an administrator to add, edit, deactivate or reorder
activities.

## Staff pages

Create a team listing and individual staff profiles.

Each profile can include: - Portrait. - Name and role. - Biography. -
Specialties. - Certifications. - Languages. - Activities they are
qualified to provide. - Upcoming sessions or bookable availability.

Do not expose private staff data publicly.

## Retreat pages

Create an overview and detail pages for retreats.

Each scheduled retreat should contain: - Name, description and
imagery. - Duration and fixed dates. - Day-by-day program. - Included
activities. - Staff members. - Price and payment terms. - Capacity and
remaining places. - Booking CTA.

Custom retreats should have a clear request form: - Preferred dates. -
Number of participants. - Preferred activities. - Desired duration. -
Notes / special requests. - Contact details.

A custom retreat request is not a confirmed booking. It should enter an
admin review workflow.

## Supporting pages

-   About / The Studio
-   Contact
-   FAQ
-   Terms & Conditions
-   Privacy Policy
-   Cancellation Policy

------------------------------------------------------------------------

# 4. Booking experience

Build booking as a real application flow, not a static form.

## Group class booking

Flow: 1. Select an activity or class. 2. Browse available dates and
sessions. 3. View instructor, time, duration, price and remaining
places. 4. Select a session. 5. Sign in or create an account if
necessary. 6. Review booking details. 7. Pay or complete the configured
demo checkout. 8. Display a confirmation page and booking reference.

Rules: - A class has a maximum capacity. - A full class cannot accept
another booking. - A customer cannot book the same session twice. -
Cancellation releases the reserved place when policy allows it. -
Availability must be checked server-side at booking time.

## Individual treatment / session booking

Flow: 1. Select a treatment or private session. 2. Select a staff
member, or choose automatic assignment. 3. Select a date. 4. Display
available time slots. 5. Select a slot. 6. Sign in or create an account.
7. Review price and booking details. 8. Complete checkout. 9. Display
confirmation.

Rules: - Each service has a duration. - Staff must be qualified for the
service. - Staff availability and existing appointments must be
checked. - Support configurable buffer time between appointments. -
Prevent overlapping bookings.

## Retreat booking

### Scheduled retreat

-   Select a retreat.
-   Select an available date/session.
-   Select number of participants.
-   Review included activities and price.
-   Pay in full or pay a configurable deposit.
-   Receive confirmation and booking details.

### Custom retreat

-   Submit a request.
-   Admin reviews the request.
-   Admin can contact the customer and prepare an offer.
-   The request can become a confirmed booking after approval and
    payment.

## Booking states

Use explicit, well-defined states, for example: - `pending_payment` -
`confirmed` - `cancelled` - `completed` - `no_show` - `refunded`

For custom retreat requests, use a separate status lifecycle such as: -
`new` - `in_review` - `proposal_sent` - `accepted` - `rejected` -
`converted_to_booking`

Do not mix payment status and booking status into one field.

------------------------------------------------------------------------

# 5. Customer account

Create a customer area with: - Registration and login. - Password
reset. - Optional Google OAuth if configured. - Profile editing. -
Upcoming bookings. - Past bookings. - Booking details and payment
status. - Cancellation where permitted. - Retreat requests and their
status. - Notification preferences.

Customers must only be able to access their own data.

------------------------------------------------------------------------

# 6. Staff portal

Create a staff-specific area optimized for desktop and mobile.

Staff can: - View their personal dashboard. - View today's schedule and
upcoming sessions. - Browse a calendar. - View assigned bookings and
relevant participant information. - View service details. - Set
recurring availability. - Submit unavailable dates or time ranges. -
View booking history.

Staff must not be able to access other staff members' private data or
administrative settings.

------------------------------------------------------------------------

# 7. Admin dashboard

Create a separate, functional dashboard with a clean, efficient
interface. The dashboard may use a more compact visual language than the
public website while retaining the Oasium palette.

## Overview

-   Today's bookings.
-   Upcoming bookings.
-   Active customers.
-   Class occupancy.
-   Revenue overview.
-   Revenue by activity.
-   Upcoming retreats.
-   Recent booking activity.

## Bookings

-   Search, filter and sort bookings.
-   View booking details.
-   Create a booking manually.
-   Edit or cancel bookings.
-   Change staff assignment.
-   View payment status.
-   Record admin actions where relevant.
-   Export CSV.

## Calendar

-   Day, week and month views.
-   Filter by activity, staff member and booking type.
-   Create and edit sessions.
-   Display staff availability and conflicts.
-   Make it easy to identify full classes and unavailable staff.

## Activities

-   Full CRUD.
-   Categories.
-   Description and images.
-   Duration and price.
-   Group or individual format.
-   Capacity.
-   Required qualifications.
-   Active / inactive status.

## Staff

-   Create and edit staff profiles.
-   Assign roles and qualifications.
-   Associate staff with activities.
-   Manage availability.
-   Activate / deactivate accounts.

## Customers

-   Search customers.
-   View contact details.
-   View booking history.
-   View payment history.
-   Manage customer accounts within permission limits.

## Retreats

-   Create and edit retreat programs.
-   Manage scheduled dates.
-   Set capacity and price.
-   Manage included activities and staff.
-   View participants.
-   Review custom retreat requests.
-   Send or record proposals and convert accepted requests into
    bookings.

## Settings

-   Studio information.
-   Opening hours.
-   Time zone.
-   Currency.
-   Booking lead time.
-   Cancellation policy.
-   Payment settings.
-   Notification settings.

------------------------------------------------------------------------

# 8. Technical architecture

Use the following stack unless the existing repository has a strong
reason to retain an alternative.

## Frontend

-   Next.js with App Router.
-   React.
-   TypeScript in strict mode.
-   Tailwind CSS.
-   shadcn/ui for accessible primitives where appropriate.
-   React Hook Form.
-   Zod for validation.
-   FullCalendar or an equivalent calendar component for scheduling.

## Backend and data

-   Supabase.
-   PostgreSQL.
-   Supabase Auth.
-   Supabase Storage.
-   Supabase Realtime only where it provides real value.
-   PostgreSQL functions / RPC for critical transactional booking
    operations.

## Integrations

-   Stripe for payments.
-   Resend for transactional emails.
-   Google OAuth optional.

## Deployment

-   Vercel for the Next.js application.
-   Supabase for database, authentication and storage.
-   GitHub for source control.

Do not expose service-role keys or payment secrets to the browser.

------------------------------------------------------------------------

# 9. Suggested application structure

Adapt this to the existing repository rather than enforcing it blindly.

``` text
src/
  app/
    (public)/
      page.tsx
      studio/
      activities/
      retreats/
      team/
      contact/
    (auth)/
      login/
      register/
      forgot-password/
    account/
      page.tsx
      bookings/
      retreats/
      profile/
    staff/
      page.tsx
      calendar/
      availability/
      bookings/
    dashboard/
      page.tsx
      bookings/
      calendar/
      activities/
      staff/
      customers/
      retreats/
      settings/
    api/
      webhooks/
        stripe/
  components/
    ui/
    layout/
    public/
    booking/
    calendar/
    dashboard/
  features/
    auth/
    activities/
    bookings/
    availability/
    staff/
    retreats/
    payments/
    notifications/
  lib/
    supabase/
    stripe/
    email/
    validations/
    permissions/
    utils/
  types/
  styles/
supabase/
  migrations/
  seed.sql
```

Use feature-based modules for business logic. Avoid putting complex
booking logic directly inside React components.

------------------------------------------------------------------------

# 10. Database design

Design a normalized PostgreSQL schema with UUID primary keys, foreign
keys, indexes, timestamps and appropriate constraints.

Suggested entities:

-   `profiles`
-   `roles` or a secure role field / role mapping
-   `activities`
-   `activity_categories`
-   `staff_profiles`
-   `staff_qualifications`
-   `staff_activities`
-   `availability_rules`
-   `availability_exceptions`
-   `class_sessions`
-   `class_bookings`
-   `individual_appointments`
-   `retreat_programs`
-   `retreat_sessions`
-   `retreat_bookings`
-   `retreat_activities`
-   `custom_retreat_requests`
-   `payments`
-   `reviews`
-   `notifications`
-   `studio_settings`
-   `admin_audit_logs`

Review the model carefully before implementation. Avoid duplicating data
unnecessarily.

Important modeling principles: - A group class is a scheduled session
with a capacity and one assigned instructor. - A class booking
represents one customer's place in that session. - An individual
appointment has a service, customer, staff member, start time and end
time. - A retreat program is a reusable product/template. - A retreat
session represents a concrete scheduled occurrence of a program. - A
retreat booking represents a customer or party booking places on a
retreat session. - A custom retreat request is not a confirmed
booking. - A payment is a separate record and may be associated with a
booking. - Store timestamps consistently and display them in the
studio's configured time zone.

Use appropriate database constraints and indexes for common lookups and
booking operations.

------------------------------------------------------------------------

# 11. Booking integrity and concurrency

This is a critical requirement.

Never rely only on frontend availability checks.

The server/database must prevent: - Two customers taking the final place
in a class. - The same customer booking the same class twice. - One
staff member receiving overlapping individual appointments. - One staff
member being assigned to overlapping classes or appointments. - A
customer booking an unavailable time slot. - Capacity being exceeded by
concurrent requests.

Use transactions and database-level constraints or carefully designed
PostgreSQL RPC functions for booking creation.

For staff time conflicts, use a robust interval-overlap strategy.
Consider PostgreSQL range types and exclusion constraints where
appropriate.

For group classes, lock or atomically update the session capacity during
booking.

For payment flows: - Use a pending booking / reservation hold with a
defined expiry. - Do not mark a booking as paid based only on a client
redirect. - Verify Stripe webhook signatures on the server. - Process
webhooks idempotently. - Handle failed, expired and duplicated payment
events safely. - Keep booking status and payment status separate.

If Stripe credentials are not available, implement a clearly labeled
development payment mode. Never pretend a simulated payment is a real
payment.

------------------------------------------------------------------------

# 12. Availability engine

The availability engine must combine: - Studio opening hours. - Staff
recurring availability. - Staff exceptions and leave. - Existing
sessions and appointments. - Activity duration. - Buffer time. - Booking
lead time. - Booking horizon. - Retreat or event commitments.

Support two staff assignment modes: 1. Customer chooses from eligible
staff who are available. 2. System automatically assigns an eligible
available staff member.

Automatic assignment should be deterministic and fair where possible. A
simple strategy can prioritize the least-loaded eligible staff member,
while preserving an admin override.

All availability must be calculated in the configured studio time zone.
Store timestamps consistently in the database and handle daylight-saving
changes correctly.

------------------------------------------------------------------------

# 13. Authentication, authorization and security

Implement role-based access for: - `customer` - `staff` - `admin`

Use Supabase Auth for identity.

Requirements: - Protect private routes. - Enforce permissions
server-side. - Enable Row Level Security on all exposed tables. -
Customers can only read and manage their own records, within allowed
business rules. - Staff can only access their own profile, availability
and assigned bookings. - Admins can manage operational data. - Never
trust a role supplied by the client. - Validate all user input
server-side. - Keep secrets in environment variables. - Secure file
uploads and storage access. - Verify payment webhooks. - Log important
administrative actions.

Create and document a clear RLS policy for each table. Do not leave
production tables open to public access.

------------------------------------------------------------------------

# 14. Payments and email

## Stripe

Support: - Full payment for classes and treatments. - Full payment or
deposit for retreats. - Remaining balance tracking where deposits are
used. - Refunds and payment history. - Webhook-driven payment
confirmation.

The server must calculate the authoritative price. Never trust a price
submitted by the browser.

## Resend

Create transactional email templates for: - Booking confirmation. -
Payment confirmation. - Booking cancellation. - Booking changes. -
Upcoming session reminders. - Staff assignment notifications. - Retreat
request received. - Retreat proposal sent. - Retreat booking
confirmation. - Refund confirmation.

Keep email sending server-side and handle failures without corrupting
booking state.

------------------------------------------------------------------------

# 15. Design system and UI requirements

Create reusable design tokens for: - Colors. - Typography. - Spacing. -
Borders. - Shadows. - Radius. - Buttons. - Form controls. - Cards. -
Navigation. - Dialogs and notifications.

The public site must strictly follow the warm neutral visual direction
described above.

Avoid: - Dominant green. - Bright saturated colors. - Generic wellness
gradients. - Excessive rounded cards. - Heavy shadows. - Generic
dashboard visuals on public pages. - Overly playful typography. -
Crowded layouts.

Use the same brand tokens in the customer, staff and admin areas, but
prioritize clarity and information density in operational interfaces.

Accessibility: - Semantic HTML. - Keyboard navigation. - Visible focus
states. - Proper labels and errors. - Sufficient contrast. - Accessible
dialogs and menus. - Respect reduced-motion preferences.

Responsive behavior: - Mobile-first booking flows. - Mobile
navigation. - Responsive staff schedule. - Admin tables that remain
usable on small screens. - Touch-friendly controls.

------------------------------------------------------------------------

# 16. Seed data and demo experience

The application should look populated and convincing immediately after
setup.

Create realistic seed data: - 5 activity categories. - 10--15 sample
activities. - 6--8 fictional staff profiles. - Staff qualifications and
activity assignments. - Recurring availability rules. - Several weeks of
class sessions. - Sample individual appointment availability. - 2--3
scheduled retreat programs with upcoming dates. - A few custom retreat
requests. - Demo customer accounts and bookings where safe.

Use fictional names and clearly identify demo content where appropriate.
Do not invent real testimonials or claim fictional certifications belong
to real people.

Use high-quality image assets with appropriate licensing. If image
assets are not available, use deliberate placeholders with correct
aspect ratios rather than broken remote URLs.

------------------------------------------------------------------------

# 17. Testing and quality

Use: - Vitest for unit tests. - Playwright for end-to-end tests. -
TypeScript strict mode. - ESLint and formatting conventions.

Test critical scenarios: 1. Customer registers and logs in. 2. Customer
books a group class. 3. Last available class place cannot be
double-booked. 4. Customer cannot book the same session twice. 5.
Customer books an individual treatment. 6. Unqualified staff cannot be
assigned to a service. 7. Staff cannot receive overlapping appointments.
8. Automatic staff assignment selects an eligible available person. 9.
Staff can view their own schedule but not another staff member's private
data. 10. Admin can create and edit activities. 11. Admin can create and
manage class sessions. 12. Customer can submit a custom retreat request.
13. Admin can review and convert a retreat request. 14. Payment webhook
updates payment and booking state idempotently. 15. Unauthorized users
cannot access protected routes or records.

Run lint, type checking and relevant tests after implementation. Fix
errors rather than hiding or bypassing them.

------------------------------------------------------------------------

# 18. Implementation roadmap

Implement in the following order. Keep the project runnable after each
stage.

## Stage 0 --- Repository inspection

-   Inspect existing files and dependencies.
-   Identify current framework and conventions.
-   Check environment configuration.
-   Report any missing credentials or blockers.
-   Propose a concise implementation plan.

## Stage 1 --- Foundation and design system

-   Set up or adapt Next.js and TypeScript.
-   Define brand tokens and typography.
-   Create reusable layout and UI primitives.
-   Implement responsive navigation and footer.

## Stage 2 --- Public website

-   Homepage.
-   Studio page.
-   Activity listing and details.
-   Staff listing and profiles.
-   Retreat listing and details.
-   Contact and supporting pages.

## Stage 3 --- Database and authentication

-   Create Supabase schema and migrations.
-   Add seed data.
-   Configure authentication.
-   Implement roles and RLS.
-   Add protected route handling.

## Stage 4 --- Booking engine

-   Availability engine.
-   Group class booking.
-   Individual appointment booking.
-   Staff selection and automatic assignment.
-   Booking state management.
-   Concurrency protection.

## Stage 5 --- Customer and staff areas

-   Customer dashboard.
-   Booking history and cancellation.
-   Staff dashboard.
-   Staff availability and schedule.

## Stage 6 --- Admin dashboard

-   Overview.
-   Bookings.
-   Calendar.
-   Activities.
-   Staff.
-   Customers.
-   Retreats.
-   Settings.

## Stage 7 --- Retreat workflows

-   Scheduled retreats.
-   Capacity management.
-   Participant bookings.
-   Custom retreat requests.
-   Admin review and proposals.

## Stage 8 --- Payments and notifications

-   Stripe integration.
-   Webhooks.
-   Resend templates.
-   Reminder workflows.
-   Refund handling.

## Stage 9 --- Quality and deployment

-   Unit and E2E tests.
-   Accessibility and responsive review.
-   Security and RLS review.
-   Performance and SEO.
-   Deployment documentation.

------------------------------------------------------------------------

# 19. Development instructions for Claude Code

-   Start by inspecting the repository. Do not assume it is empty.
-   Before adding dependencies, check whether equivalent tools are
    already installed.
-   Do not rewrite working parts without a clear reason.
-   Implement features end-to-end rather than creating disconnected UI
    mockups.
-   Keep business logic out of presentation components.
-   Use server-side validation and authorization.
-   Keep database migrations in version control.
-   Never commit secrets or real credentials.
-   Add an `.env.example` with documented variable names.
-   If credentials are missing, implement a safe local development mode
    and document what requires configuration.
-   Do not silently fake Stripe payments, email delivery or real-time
    functionality.
-   Use realistic demo data so the application can be explored locally.
-   Make the public website visually polished before spending excessive
    time on secondary dashboard details.
-   Keep all routes, buttons, forms and navigation functional.
-   Do not leave dead buttons or decorative controls that imply
    unavailable functionality.
-   After each stage, run the relevant checks and summarize what was
    implemented, what was tested and what remains.
-   Ask questions only when a decision genuinely blocks implementation.
    Otherwise, make a sensible documented choice and continue.

## Definition of done

Oasium Wellness is complete when: - The public site has a coherent,
polished, responsive identity. - Visitors can explore activities, staff
and retreats. - Customers can register and manage their bookings. -
Group classes and individual appointments can be booked safely. - Staff
can manage their availability and view their schedules. - Admins can
manage the studio's operational data. - Scheduled and custom retreats
have functional workflows. - Payments and notifications work when
configured, with safe development alternatives. - Database security and
booking integrity have been tested. - The project can be installed and
run using the documentation.

**Final product goal:** a credible, premium wellness studio website
backed by a real booking and management platform---not merely a static
landing page or a collection of dashboard mockups.
