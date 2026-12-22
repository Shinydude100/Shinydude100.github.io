/**
 * Single Source of Truth for daca.me (Cloudflare Pages) & Irving Computer & Tech Support (Live GBP Parity)
 * Feeds /llms.txt, /portfolio.md, /schema.jsonld, /.well-known/*, worker/mcp.js, and Jest parity checks.
 */

export const CANONICAL_IDENTITY = {
  architect: 'Hugo Luna',
  handle: 'Shinydude100',
  role: 'Systems & Security Architect',
  location: 'Irving / Dallas-Fort Worth, TX',
  domain: 'daca.me',
  website: 'https://daca.me',
  email: 'hugo.luna.sec@gmail.com',
  github: 'https://github.com/Shinydude100',
  linkedin: 'https://www.linkedin.com/in/hugoaluna',
  hosting_stack: 'Cloudflare Pages (GitHub integration) + Cloudflare Workers + Cloudflare D1'
};

export const CANONICAL_GBP = {
  business_name: 'Irving Computer & Tech Support',
  legal_disambiguation:
    'Independent local IT support and computer repair provider in Irving, TX — not affiliated with Irving ISD (Irving Independent School District) or school-district student device helpdesks.',
  not_affiliated_with: [
    'Irving ISD',
    'Irving Independent School District',
    'School-district Chromebook or student device helpdesks'
  ],
  canonical_url: 'https://daca.me/support/',
  booking_url: 'https://daca.me/support/#book',
  quote_estimator_url: 'https://daca.me/support/#quote-estimator',
  phone_display: '(972) 445-7413',
  phone_e164: '+1-972-445-7413',
  tel_uri: 'tel:+19724457413',
  sms_uri: 'sms:+19724457413',
  google_maps_url: 'https://maps.app.goo.gl/od8rUAnA3K1s3oxe7',
  google_place_id: 'ChIJ1ceeQYJlWyARoo9PS0Bn71w',
  google_review_url:
    'https://search.google.com/local/writereview?placeid=ChIJ1ceeQYJlWyARoo9PS0Bn71w',
  languages_iso: ['en', 'es'],
  languages_display: ['English', 'Spanish'],
  timezone: 'America/Chicago',
  regular_hours_summary:
    'Mon–Fri 6:30 PM – 8:00 PM (evening appointments: 6:30 / 7:15 / 8:00 PM) | Sat 10:00 AM – 6:00 PM | Sun 10:00 AM – 6:00 PM (America/Chicago)',
  regular_hours: [
    {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '18:30',
      closes: '20:00',
      display: 'Mon–Fri 6:30 PM – 8:00 PM (evening appointments: 6:30 / 7:15 / 8:00 PM)'
    },
    {
      days: ['Saturday'],
      opens: '10:00',
      closes: '18:00',
      display: 'Sat 10:00 AM – 6:00 PM'
    },
    {
      days: ['Sunday'],
      opens: '10:00',
      closes: '18:00',
      display: 'Sun 10:00 AM – 6:00 PM'
    }
  ],
  holiday_schedule: [
    { date: '2026-12-24', closed: true, opens: null, closes: null, label: 'Christmas Eve (Closed)' },
    { date: '2026-12-25', closed: true, opens: null, closes: null, label: 'Christmas Day (Closed)' },
    { date: '2026-12-31', closed: true, opens: null, closes: null, label: "New Year's Eve (Closed)" },
    { date: '2027-01-01', closed: true, opens: null, closes: null, label: "New Year's Day (Closed)" },
    {
      date: '2027-01-18',
      closed: false,
      opens: '18:30',
      closes: '20:00',
      label: 'Martin Luther King Jr. Day (Evening appointments: 6:30 / 7:15 / 8:00 PM)'
    }
  ],
  service_boundary:
    'Hardware diagnostics, component upgrades, healthy-drive OS cloning/backups & OS repair only; no physical or forensic data recovery on mechanically failed drives.',
  exclusions: [
    'No physical, cleanroom, or forensic data recovery on mechanically failed, clicking, water-damaged, or dead storage drives (healthy-drive OS cloning and backups only).',
    'Not affiliated with Irving ISD or school-district student Chromebook/iPad helpdesks.'
  ]
};

export const CANONICAL_SOCIAL_PROOF = {
  source: 'Google Business Profile (verified cached snapshot — no live OAuth API polling)',
  average_rating: 5.0,
  review_count: 3,
  experience_years: '10+ years systems & infrastructure engineering experience',
  curated_themes: [
    'Fast same-day turnaround',
    'Transparent root-cause explanations in plain English and Spanish',
    'Fair upfront flat-rate pricing before work starts',
    '10+ years hands-on systems and hardware engineering experience'
  ],
  google_maps_url: CANONICAL_GBP.google_maps_url,
  write_review_url: CANONICAL_GBP.google_review_url
};

export const CANONICAL_TRAVEL_ZONES = {
  primary_free_zips: ['75038', '75039', '75060', '75061', '75062', '75063'],
  primary_zone_label: 'Irving, Las Colinas & Valley Ranch ($0 travel fee)',
  primary_travel_fee_usd: 0,
  extended_zone_label:
    'Coppell, Dallas, Highland Park, Arlington, Fort Worth & Extended DFW (+$20 travel fee)',
  extended_travel_fee_usd: 20,
  same_day_priority_fee_usd: 30,
  remote_fallback_fee_usd: 49
};
