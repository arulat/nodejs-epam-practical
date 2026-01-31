INSERT INTO validation_rules (rule_name, field_name, regex_pattern, error_code, error_message, is_active)
VALUES
  -- Email
  ('email_required', 'email', NULL, 'EMAIL_REQUIRED', 'Email is required.', TRUE),
  ('email_format',   'email', '^[^\\s@]+@[^\\s@]+\\.[^\\s@]{2,}$', 'EMAIL_FORMAT',
   'Enter a valid email address (e.g., name@example.com).', TRUE),

  -- Password
  ('password_required',    'password', NULL, 'PASSWORD_REQUIRED', 'Password is required.', TRUE),
  ('password_min_length',  'password', '^.{8,}$', 'PASSWORD_MIN_LENGTH',
   'Password must be at least 8 characters long.', TRUE),
  ('password_has_number',  'password', '.*[0-9].*', 'PASSWORD_HAS_NUMBER',
   'Password must include at least 1 number.', TRUE),
  ('password_has_special', 'password', '.*[^A-Za-z0-9].*', 'PASSWORD_HAS_SPECIAL',
   'Password must include at least 1 special character (e.g., !@#$).', TRUE),

  -- Phone
  ('phone_required',     'phone', NULL, 'PHONE_REQUIRED', 'Phone number is required.', TRUE),
  ('phone_e164_format',  'phone', '^\\+[0-9]{8,15}$', 'PHONE_E164_FORMAT',
   'Enter a valid E.164 phone number (e.g., +14155552671).', TRUE),

  -- LENGTH_EXCEEDED (generic code; per-field constraints/messages)
  ('email_length_exceeded',    'email',    '^.{0,254}$', 'LENGTH_EXCEEDED',
   'Email must be at most 254 characters.', TRUE),
  ('password_length_exceeded', 'password', '^.{0,128}$', 'LENGTH_EXCEEDED',
   'Password must be at most 128 characters.', TRUE),
  ('phone_length_exceeded',    'phone',    '^.{0,32}$',  'LENGTH_EXCEEDED',
   'Phone number must be at most 32 characters.', TRUE)
ON CONFLICT (rule_name) DO NOTHING;
