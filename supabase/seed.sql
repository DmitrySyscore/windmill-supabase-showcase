-- Optional test data so that list_feedback / feedback_stats
-- return something right away.
insert into public.feedback (name, email, category, rating, message, status, priority)
values
  ('Anna',   'anna@example.com',   'bug',      2, 'The Save button does not work in Safari', 'in_review', 'high'),
  ('Boris',  'boris@example.com',  'feature',  4, 'I would love a dark theme',               'new',       'normal'),
  ('Vera',   null,                 'question', 5, 'How do I set up SSO?',                    'resolved',  'low'),
  ('Gleb',   'gleb@example.com',   'other',    1, 'Everything is broken',                    'new',       'high');
