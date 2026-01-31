const MAX_EMAIL_LEN = 254;
const MAX_PASSWORD_LEN = 128;
const MAX_PHONE_LEN = 32;

// Reasonable, non-RFC-perfect email regex: local@domain.tld (no spaces)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// E.164 per requirement here: "+" + 8–15 digits, no spaces/parentheses
const PHONE_E164_REGEX = /^\+[0-9]{8,15}$/;

const DIGIT_REGEX = /[0-9]/;
const SPECIAL_REGEX = /[^A-Za-z0-9]/;

const MSG = {
    INVALID_TYPE: "Invalid input type: expected a string.",
    LENGTH_EXCEEDED_EMAIL: `Email must be at most ${MAX_EMAIL_LEN} characters.`,
    LENGTH_EXCEEDED_PASSWORD: `Password must be at most ${MAX_PASSWORD_LEN} characters.`,
    LENGTH_EXCEEDED_PHONE: `Phone number must be at most ${MAX_PHONE_LEN} characters.`,

    EMAIL_REQUIRED: "Email is required.",
    EMAIL_FORMAT: "Enter a valid email address (e.g., name@example.com).",

    PASSWORD_REQUIRED: "Password is required.",
    PASSWORD_MIN_LENGTH: "Password must be at least 8 characters long.",
    PASSWORD_HAS_NUMBER: "Password must include at least 1 number.",
    PASSWORD_HAS_SPECIAL: "Password must include at least 1 special character (e.g., !@#$).",

    PHONE_REQUIRED: "Phone number is required.",
    PHONE_E164_FORMAT: "Enter a valid E.164 phone number (e.g., +14155552671).",
};

const ok = () => ({ valid: true, errors: [] });
const fail = (errors) => ({ valid: false, errors });
const err = (code, message) => ({ code, message });

function validateEmail(value) {
    if (value == null) return fail([err("EMAIL_REQUIRED", MSG.EMAIL_REQUIRED)]);
    if (typeof value !== "string") return fail([err("INVALID_TYPE", MSG.INVALID_TYPE)]);
    if (value.length > MAX_EMAIL_LEN) return fail([err("LENGTH_EXCEEDED", MSG.LENGTH_EXCEEDED_EMAIL)]);

    const v = value.trim();
    const errors = [];

    if (v.length === 0) errors.push(err("EMAIL_REQUIRED", MSG.EMAIL_REQUIRED));
    else if (!EMAIL_REGEX.test(v)) errors.push(err("EMAIL_FORMAT", MSG.EMAIL_FORMAT));

    return errors.length ? fail(errors) : ok();
}

function validatePassword(value) {
    if (value == null) return fail([err("PASSWORD_REQUIRED", MSG.PASSWORD_REQUIRED)]);
    if (typeof value !== "string") return fail([err("INVALID_TYPE", MSG.INVALID_TYPE)]);
    if (value.length > MAX_PASSWORD_LEN) return fail([err("LENGTH_EXCEEDED", MSG.LENGTH_EXCEEDED_PASSWORD)]);

    const errors = [];

    if (value.length === 0) errors.push(err("PASSWORD_REQUIRED", MSG.PASSWORD_REQUIRED));
    if (value.length > 0 && value.length < 8) errors.push(err("PASSWORD_MIN_LENGTH", MSG.PASSWORD_MIN_LENGTH));
    if (value.length > 0 && !DIGIT_REGEX.test(value)) errors.push(err("PASSWORD_HAS_NUMBER", MSG.PASSWORD_HAS_NUMBER));
    if (value.length > 0 && !SPECIAL_REGEX.test(value)) errors.push(err("PASSWORD_HAS_SPECIAL", MSG.PASSWORD_HAS_SPECIAL));

    return errors.length ? fail(errors) : ok();
}

function validatePhone(value) {
    if (value == null) return fail([err("PHONE_REQUIRED", MSG.PHONE_REQUIRED)]);
    if (typeof value !== "string") return fail([err("INVALID_TYPE", MSG.INVALID_TYPE)]);
    if (value.length > MAX_PHONE_LEN) return fail([err("LENGTH_EXCEEDED", MSG.LENGTH_EXCEEDED_PHONE)]);

    const v = value.trim();
    const errors = [];

    if (v.length === 0) errors.push(err("PHONE_REQUIRED", MSG.PHONE_REQUIRED));
    else if (!PHONE_E164_REGEX.test(v)) errors.push(err("PHONE_E164_FORMAT", MSG.PHONE_E164_FORMAT));

    return errors.length ? fail(errors) : ok();
}

module.exports = { validateEmail, validatePassword, validatePhone };
