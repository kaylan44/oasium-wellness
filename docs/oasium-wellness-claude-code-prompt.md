# Claude Code — Oasium Wellness (V1)

## Mission

Build **Oasium Wellness**, a polished full-stack website and booking platform for a fictional premium wellness studio in Singapore. This is a **portfolio project**: visitors must be able to explore everything immediately, without creating an account.

V1 combines:

1. A high-end public website that conveys the studio's atmosphere and leads visitors to book.
2. A real guest booking flow for group classes and individual sessions, with a simulated payment.
3. An open admin dashboard, reachable in one click from the public site.

Implement in coherent stages, keep the project runnable after each one, and keep the code maintainable.

## Scope decisions

These decisions take precedence over anything else in this document.

| Topic | V1 decision |
| --- | --- |
| Authentication | None: no accounts, login or roles |
| Admin access | One click, top right of the public site, open to everyone |
| Customer | Books as a guest (name + email), gets a confirmation page with a reference. No customer area, no self-service cancellation |
| Staff portal | None: schedules and availability are managed in the admin |
| Retreats | Presentation pages + custom retreat request. No online retreat booking |
| Payment | Simulated. The interface says that nothing is charged online |
| Currency | USD only |
| Demo data | Shared Supabase database, reset every night |
| Language | English, public site and admin |
| Time zone | Studio time (`Asia/Singapore`), stated in the booking flow |

**Planned for V2:** Stripe, online retreat booking, transactional emails.

**Out of scope:** customer accounts, staff portal, deposits, refunds, CSV export.

Do not build V2 features or leave disabled buttons announcing them.

---

# 1. Brand and creative direction

## Brand

- **Name:** Oasium Wellness
- **Tagline:** Move. Breathe. Restore.
- **Location:** Singapore (fictional studio, presented as real on the website)
- **Positioning:** organic luxury, calm, intimate, refined, contemporary wellness

Oasium offers yoga, meditation, massage, pilates, fitness and multi-day wellness retreats.

## Reference image

The supplied reference image is a **color reference only**: warm ivory, taupe, mushroom, clay and cocoa brown, with soft, low-contrast photography.

Do not reproduce its layout, composition, typography or logo treatment. The design must be original.

## Color palette

Keep these tokens centralized.

| Token | Hex | Intended use |
| --- | --- | --- |
| `--color-ivory` | `#F4F0EB` | Main page backgrounds |
| `--color-cream` | `#FAF8F5` | Cards, elevated surfaces, forms |
| `--color-sand` | `#E6DDD3` | Secondary backgrounds, subtle panels |
| `--color-taupe` | `#B6A696` | Decorative borders, muted accents |
| `--color-mushroom` | `#8F7D6F` | Decorative accents, large text only |
| `--color-mushroom-dark` | `#6F5F53` | Secondary text at normal size |
| `--color-clay` | `#A77F68` | Small highlights, selected states, not small text |
| `--color-clay-dark` | `#7F5742` | Accent text and links |
| `--color-cocoa` | `#59483F` | Strong text, dark surfaces, footer |
| `--color-espresso` | `#302722` | Main typography |
| `--color-forest` | `#38473C` | Coloured sections, selected states |
| `--color-sage` | `#B9C3AE` | Coloured sections, summary panels |
| `--color-terracotta` | `#99482D` | Main buttons, one coloured section per page |
| `--color-blush` | `#EFD9CB` | Coloured sections, timetables |
| `--color-white` | `#FFFFFF` | Text on dark surfaces |

`mushroom` and `clay` fall below the 4.5:1 WCAG AA ratio on light backgrounds. Use the `-dark` variants for normal-size text.

Public pages alternate ivory with full-width coloured sections, so that no two neighbours share a color.

Avoid vivid gradients and neon colors.

## Typography

- Headings: a refined high-contrast serif (for example Cormorant Garamond or Playfair Display).
- Body and interface: an understated sans-serif (for example DM Sans or Inter).
- Large serif headlines, comfortable body line-height, controlled letter spacing on small labels.
- Avoid heavy bold type. Use italic serif emphasis sparingly.

## Layout and imagery

- Large, atmospheric photography: warm interiors, stone, linen, wood, soft daylight, treatments, yoga spaces.
- Images should feel editorial and authentic, not like corporate stock photos.
- Generous whitespace, with asymmetrical layouts where appropriate.
- Restrained borders, subtle shadows and soft corners rather than heavily rounded cards.
- Subtle transitions only.
- No dashboard-style UI on the public site. Booking must stay highly usable.

The result should feel like a high-end boutique spa, not a generic fitness app.

---

# 2. Product scope

Oasium is a **studio**, not a hotel or resort. Retreats are programs organized by the studio and do not imply that it owns accommodation.

## Activity categories

Yoga, Meditation, Massage & Wellness, Pilates, Fitness & Movement. Activities are data-driven and managed in the admin.

## What visitors can do

1. **Book a group class:** a place in a scheduled session with limited capacity.
2. **Book an individual session:** a treatment or private session with a qualified staff member.
3. **Request a custom retreat:** a request reviewed in the admin, not a booking.

## Staff assignment

For individual sessions, the customer either picks a qualified, available staff member or lets the system assign one. The admin can override the assignment.

---

# 3. Public website

Responsive and in English.

## Navigation

- Home, The Studio, Activities, Retreats, Our Team, Contact
- Book a Session (primary CTA)
- **Admin access, top right:** a discreet but easy to find link ("Admin") that opens the dashboard directly

On mobile, the accessible menu includes the admin link.

## Homepage

1. **Hero:** immersive photography, brand name, concise headline such as "A softer way to reconnect.", supporting line, and a booking search bar (activity, date, time of day) that opens the booking page with matching results.
2. **Introduction:** short brand statement.
3. **Activities:** the five categories in an image-led layout, each linking to the filtered activity list.
4. **Featured classes:** upcoming sessions with title, instructor, date/time, duration, price, remaining places and booking CTA.
5. **The studio:** photography and short presentation.
6. **Our team:** selected staff, linking to their profiles.
7. **Retreats:** upcoming programs and the custom retreat offering.
8. **Testimonials:** short quotes, never presented as verified.
9. **Visit / contact:** location, opening hours, contact details, map placeholder.
10. **Footer:** navigation, contact, policies.

## Activities

- Overview page with category filters.
- One detail page per activity: name, category, description, images, duration, price, level if relevant, group or individual format, capacity for group classes, qualified staff, upcoming sessions or available slots, booking CTA.

Sample catalog: Hatha Yoga, Yin Yoga, Private Yoga, Guided Meditation, Relaxing Massage, Deep Tissue Massage, Pilates Flow, Private Pilates, Mobility & Stretching.

## Team

Team listing and individual profiles: portrait, name, role, biography, specialties, certifications, languages, activities, upcoming sessions or bookable availability. Private staff data is never exposed.

## Retreats

- Overview and detail pages: name, description, imagery, duration, fixed dates, day-by-day program, included activities, staff, indicative price, group size.
- The CTA is a retreat enquiry leading to the request form. Never suggest that a place can be booked online.

**Custom retreat request form:** preferred dates, number of participants, preferred activities, desired duration, notes, name and email. Opened from a retreat page, the form records that program. After submission, show a request reference and state that it is not a confirmed booking.

## Supporting pages

The Studio, Contact, FAQ, Terms & Conditions, Privacy Policy, Cancellation Policy.

- The Privacy Policy states that what visitors enter is erased every night and masked in the open admin.
- The Contact page shows contact details only. Do not add a form that pretends to send an email.

---

# 4. Booking experience

Booking is a real application flow backed by the database.

## Booking page

- Opened from the homepage search bar, the header and activity pages, with the chosen activity, date and time of day already applied. The search bar stays available to refine.
- **Class calendar** by default: seven days by part of the day, each class clickable with its remaining places. One day at a time on small screens. A list view is also available.
- Free times of individual sessions are shown for the chosen date or activity.

## Group class

1. Choose an activity or class.
2. Browse sessions with instructor, time, duration, price and remaining places.
3. Select a session.
4. Enter name and email.
5. Review the booking.
6. Complete the simulated payment.
7. See the confirmation page and booking reference.

Rules:

- A full or past session cannot be booked.
- The same email cannot book the same session twice. Normalize emails (trim, lowercase) before comparing.
- Cancelling from the admin releases the place.

## Individual session

1. Choose a treatment or private session.
2. Choose a staff member or automatic assignment.
3. Choose a date, then an available slot.
4. Enter name and email.
5. Review, complete the simulated payment, see the confirmation.

Rules:

- Staff must be qualified for the service and available.
- Overlapping commitments are impossible, including the configurable buffer time.

## Simulated payment

- The payment step states clearly that nothing is charged online.
- **Never ask for card details**, even fake ones.
- The server calculates the price. Never trust a price sent by the browser.
- Confirming creates the booking and its payment record (`provider = simulated`) in one transaction. V1 therefore needs no temporary hold on places.
- If the place or slot was taken in the meantime, show a clear message and offer alternatives.
- Isolate payment behind a small server-side module so Stripe can be added in V2, along with reservation holds.

## Confirmation page

- Shows the reference and booking details.
- Its URL uses an unguessable identifier, not the short reference.
- States that no email is sent. Do not promise reminders or messages.

## Statuses

Keep these three separate:

- **Booking:** `confirmed`, `cancelled`, `completed`, `no_show`
- **Payment:** `simulated_paid`, `voided` (set when the booking is cancelled)
- **Retreat request:** `new`, `in_review`, `proposal_sent`, `accepted`, `rejected`

---

# 5. Admin dashboard

Open to every visitor, with a compact, efficient interface in the Oasium palette. A persistent notice explains that changes are shared and restored every night. A link leads back to the public site.

## Overview

Today's bookings, upcoming bookings, class occupancy, simulated revenue (total and by activity), upcoming retreats, new retreat requests, recent activity.

## Bookings

- Search, filter, sort and view details.
- Create a booking manually, with the same rules as the public flow.
- Edit, cancel, mark as completed or no-show.
- Change the assigned staff member, subject to qualification and availability checks.
- View payment status.

## Calendar

- Day, week and month views.
- Filters by activity, staff member and type.
- Create and edit class sessions.
- Show staff availability, conflicts and full classes.

## Activities

Create, edit, deactivate and reorder. Manage category, description, duration, price, format, capacity and qualified staff. Images are picked from the existing library.

## Staff

Create and edit profiles, associate activities, manage recurring availability and time off, activate or deactivate.

## Customers

List built from bookings and requests, with search, booking history and simulated payment history. Contact details are masked as described in section 8.

## Retreats

- Create and edit programs, dates, price, group size, included activities and staff.
- Review custom requests, change their status, record internal notes and a proposal.
- Changing a status to `proposal_sent` records it only. The interface must not claim that a message was sent.

## Settings

Studio information, opening hours, booking lead time, booking horizon, buffer time and cancellation policy text. Currency and time zone are displayed as fixed values.

## Deletion

Prefer deactivation over deletion. An activity, staff member or session linked to bookings cannot be deleted.

---

# 6. Technical architecture

- **Frontend:** Next.js (App Router), React, TypeScript strict, Tailwind CSS, shadcn/ui where useful, React Hook Form (checkout), Zod. The calendars are built in-house, without a calendar library.
- **Backend:** Supabase PostgreSQL, with PostgreSQL functions for critical booking operations.
- **Development:** hosted Supabase project, no Docker. Database tests run on an embedded PostgreSQL (PGlite) and never touch the hosted data.
- **Deployment:** Vercel and Supabase, source on GitHub.

Not used in V1: Supabase Auth, Supabase Storage, Realtime, Stripe, Resend.

## Suggested structure

```text
src/
  app/
    (public)/
      page.tsx
      studio/
      activities/
      retreats/
      team/
      contact/
      book/
    admin/
      page.tsx
      bookings/
      calendar/
      activities/
      staff/
      customers/
      retreats/
      settings/
    api/
      cron/reset-demo/
  components/
    ui/
    layout/
    public/
    booking/
    admin/
  features/
    activities/
    availability/
    bookings/
    customers/
    payments/
    retreats/
    staff/
  lib/
    supabase/
    validations/
    utils/
supabase/
  migrations/
  seed.sql
```

Keep business logic in feature modules, out of React components.

---

# 7. Data model and booking integrity

## Entities

Normalized schema with UUID keys, foreign keys, constraints, indexes and timestamps:

- `activity_categories`, `activities`
- `staff_profiles`, `staff_activities` (qualifications)
- `availability_rules`, `availability_exceptions`
- `class_sessions`, `class_bookings`
- `individual_appointments`
- `staff_commitments`
- `customers` (unique normalized email, no account)
- `payments`
- `retreat_programs`, `retreat_sessions`, `retreat_activities`, `retreat_staff`
- `custom_retreat_requests`
- `studio_settings`

Principles:

- Bookings store the price paid, so later price changes do not alter history.
- Store amounts as integer US dollar cents.
- Store timestamps in UTC (`timestamptz`) and display them in studio time.

## Staff conflicts

Classes, appointments and retreats live in separate tables, and a PostgreSQL exclusion constraint only covers one table. Every commitment therefore also writes a row to `staff_commitments`:

- staff member, time range (`tstzrange`), source type and source ID;
- an exclusion constraint prevents overlapping active ranges for the same staff member;
- appointment ranges include the buffer time;
- the row is created, moved or released in the same transaction as its source.

## Concurrency

Never rely on frontend checks. The database must prevent:

- two customers taking the last place in a class;
- the same email booking the same session twice;
- overlapping commitments for one staff member;
- booking an unavailable slot.

Create bookings through transactional PostgreSQL functions. Lock the class session row while checking its capacity, and support double submission with an idempotency key.

## Availability engine

Combines opening hours, recurring availability, time off, existing commitments, activity duration, buffer time, lead time and booking horizon.

Automatic assignment picks the eligible, available staff member with the lightest load that day, with a stable tie-break. If a conflict occurs during confirmation, try the next eligible person.

---

# 8. Security and shared demo

The admin is public by design, so the demo must stay safe without authentication.

- **Database access:** server only. Enable RLS on every table with no policy for public roles, so the browser cannot query the database directly. The secret key never reaches the client.
- **Validation:** every input is validated server-side with Zod.
- **Personal data:** names and emails entered by visitors are masked server-side in all admin responses (for example `M••• D•••`, `m•••@•••`). Fictional seed customers stay readable. Searching must not reveal masked values.
- **Forms:** state that no email is sent.
- **Free text:** strict length limits, displayed as plain text only. Notes from visitor retreat requests are masked too.
- **Images:** no uploads.
- **Abuse:** rate-limit write operations, and cap the number of records that can be created between resets.
- **Secrets:** environment variables only, documented in `.env.example`.

## Nightly reset

- A scheduled job restores the seed data every night at a documented time.
- The endpoint is protected by a secret and must not be callable by visitors.
- The reset runs in one transaction, so a failure leaves the previous data intact.
- All visitor data is permanently erased.
- Seed dates are relative to the reset day, so the calendar always looks current.

---

# 9. Design system and UI

Reusable tokens and components for colors, typography, spacing, borders, shadows, radius, buttons, forms, cards, navigation, dialogs and notifications. The admin uses the same tokens but favors clarity and density.

**Accessibility:** semantic HTML, keyboard navigation, visible focus, proper labels and errors, WCAG AA contrast, accessible dialogs and menus, reduced-motion support.

**Responsive:** mobile-first booking, accessible mobile menu, admin tables and calendar usable on small screens, touch-friendly controls.

---

# 10. Seed data

The application must look populated right after setup:

- 5 categories and 10–15 activities;
- 6–8 fictional staff profiles with activities and recurring availability;
- several weeks of class sessions, some nearly full and some full;
- past and upcoming bookings with fictional customers;
- 2–3 retreat programs with upcoming dates;
- a few custom retreat requests in different statuses.

Seed data must respect every booking rule. Use freely licensed images (Unsplash or Pexels), stored in the project with their sources documented.

---

# 11. Testing and quality

Vitest for unit tests, Playwright for end-to-end tests, TypeScript strict, ESLint and consistent formatting.

Critical scenarios:

1. A guest books a group class and sees a confirmation.
2. Concurrent requests cannot both take the last place.
3. The same email cannot book the same session twice.
4. A guest books an individual session with a chosen staff member.
5. Automatic assignment picks a qualified, available person.
6. Unqualified staff cannot be assigned.
7. Staff cannot have overlapping commitments across classes, appointments and retreats.
8. The price is calculated by the server.
9. Cancelling from the admin releases the place or slot.
10. An admin creates and edits activities and class sessions.
11. A visitor submits a retreat request and it appears in the admin.
12. Visitor contact details are masked in admin responses.
13. The database cannot be queried with the public key.
14. The nightly reset restores the seed data and rejects calls without the secret.

Run lint, type checking and tests after each stage. Fix errors rather than bypassing them.

---

# 12. Implementation roadmap

1. **Foundation:** Next.js, tokens, typography, UI primitives, navigation, footer.
2. **Database:** schema, constraints, booking functions, RLS, seed data, reset function.
3. **Public website:** all public pages, connected to real data.
4. **Booking:** availability engine, group classes, individual sessions, simulated payment, confirmation, concurrency tests.
5. **Admin:** overview, bookings, calendar, activities, staff, customers, settings.
6. **Retreats:** request form, admin management of programs and requests.
7. **Quality and deployment:** end-to-end tests, accessibility, responsive, security, performance, SEO, scheduled reset, documentation.

---

# 13. Development instructions

- Inspect the repository before each stage, and check for existing tools before adding dependencies.
- Implement features end to end rather than disconnected mockups.
- Keep migrations in version control. Never commit secrets.
- Never pretend that a payment or an email is real.
- Leave no dead buttons or controls implying unavailable functionality.
- Exclude the admin and confirmation pages from search engine indexing.
- Summarize what was implemented, tested and left after each stage.
- Ask questions only when a decision genuinely blocks the work. Otherwise make a sensible, documented choice.

## Definition of done

V1 is complete when:

- the public site has a coherent, polished, responsive identity;
- a visitor can explore activities, staff and retreats, and book a class or individual session without an account;
- custom retreat requests reach the admin and can be processed there;
- the admin opens in one click and manages the studio's operational data;
- booking integrity and data masking have been tested;
- the nightly reset works;
- the project can be installed and run from its documentation.

**Final goal:** a credible premium wellness studio website backed by a real booking and management platform, which a recruiter can explore in a few minutes.
