# Overview

A small, production-oriented **Data Validation Module** for Node.js that supports:

- In-process validation via `validation.js`
- A REST API for validating payloads and listing active validation rules

`validation.js` exports:

- `validateEmail(value)`
- `validatePassword(value)`
- `validatePhone(value)`

Each function returns:

```json
{ "valid": true, "errors": [] }
```

or

```json
{ "valid": false, "errors": [ { "code": "SOME_CODE", "message": "Human-friendly message" } ] }
```

Key behavior:

- Email/phone are trimmed; password is **not** trimmed (spaces are meaningful)
- `null/undefined` → required error; non-string types → `INVALID_TYPE`
- Max-length guards return `LENGTH_EXCEEDED`

# Installation

Quickstart:

- Place `validation.js` in your project (e.g., `./src/validation.js`)
- Import with CommonJS
- (Optional) Add Jest for tests

```bash
npm init -y
npm i -D jest
```

```js
const { validateEmail, validatePassword, validatePhone } = require("./src/validation");
```

# Usage Examples

## Email

```js
const { validateEmail } = require("./src/validation");

console.log(validateEmail("user@example.com"));
// { valid: true, errors: [] }

console.log(validateEmail("  user@@example.com  "));
// { valid: false, errors: [ { code: "EMAIL_FORMAT", message: "..." } ] }
```

## Password

```js
const { validatePassword } = require("./src/validation");

console.log(validatePassword("Abcdefg1!"));
// { valid: true, errors: [] }

console.log(validatePassword("Abcdefg!"));
// { valid: false, errors: [ { code: "PASSWORD_HAS_NUMBER", message: "..." } ] }
```

## Phone (E.164)

```js
const { validatePhone } = require("./src/validation");

console.log(validatePhone("  +14155552671  "));
// { valid: true, errors: [] }

console.log(validatePhone("+12 345"));
// { valid: false, errors: [ { code: "PHONE_E164_FORMAT", message: "..." } ] }
```

# API Endpoints

## POST /validate

Validates `email`, `password`, and `phone` in a single call.

Request JSON:

```json
{ "email": "...", "password": "...", "phone": "..." }
```

Response JSON:

```json
{
  "valid": boolean,
  "results": {
    "email": { "valid": boolean, "errors": [ { "code": "...", "message": "..." } ] },
    "password": { "valid": boolean, "errors": [ { "code": "...", "message": "..." } ] },
    "phone": { "valid": boolean, "errors": [ { "code": "...", "message": "..." } ] }
  }
}
```

Status codes:

- `200 OK` — validation executed (even when invalid)
- `400 Bad Request` — invalid JSON / invalid payload shape
- `500 Internal Server Error` — unexpected server failure

cURL:

```bash
curl -sS -X POST "https://api.example.com/validate" \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"Abcdefg1!","phone":"+14155552671"}'
```

### Example (valid=true)

Request:

```json
{ "email": "user@example.com", "password": "Abcdefg1!", "phone": "+14155552671" }
```

Response:

```json
{
  "valid": true,
  "results": {
    "email": { "valid": true, "errors": [] },
    "password": { "valid": true, "errors": [] },
    "phone": { "valid": true, "errors": [] }
  }
}
```

### Example (multiple errors across fields)

Request:

```json
{ "email": "user@@example.com", "password": "abc", "phone": "14155552671" }
```

Response:

```json
{
  "valid": false,
  "results": {
    "email": {
      "valid": false,
      "errors": [
        { "code": "EMAIL_FORMAT", "message": "Enter a valid email address (e.g., name@example.com)." }
      ]
    },
    "password": {
      "valid": false,
      "errors": [
        { "code": "PASSWORD_MIN_LENGTH", "message": "Password must be at least 8 characters long." },
        { "code": "PASSWORD_HAS_NUMBER", "message": "Password must include at least 1 number." },
        { "code": "PASSWORD_HAS_SPECIAL", "message": "Password must include at least 1 special character (e.g., !@#$)." }
      ]
    },
    "phone": {
      "valid": false,
      "errors": [
        { "code": "PHONE_E164_FORMAT", "message": "Enter a valid E.164 phone number (e.g., +14155552671)." }
      ]
    }
  }
}
```

---

## GET /validation-rules

Returns validation rule definitions (typically sourced from a database).

Optional query params:

- `field=email|password|phone`
- `active=true|false`

cURL example:

```bash
curl -sS "https://api.example.com/validation-rules?field=email&active=true"
```

Example response:

```json
{
  "rules": [
    {
      "id": 1,
      "rule_name": "email_required",
      "field_name": "email",
      "regex_pattern": null,
      "error_code": "EMAIL_REQUIRED",
      "error_message": "Email is required.",
      "is_active": true,
      "created_at": "2026-01-31T10:00:00.000Z",
      "updated_at": "2026-01-31T10:00:00.000Z"
    },
    {
      "id": 2,
      "rule_name": "email_format",
      "field_name": "email",
      "regex_pattern": "^[^\\\\s@]+@[^\\\\s@]+\\\\.[^\\\\s@]{2,}$",
      "error_code": "EMAIL_FORMAT",
      "error_message": "Enter a valid email address (e.g., name@example.com).",
      "is_active": true,
      "created_at": "2026-01-31T10:00:00.000Z",
      "updated_at": "2026-01-31T10:00:00.000Z"
    }
  ]
}
```

# Error Codes

| Code | Meaning |
|---|---|
| `EMAIL_REQUIRED` | Email is `null/undefined` or empty after trim. |
| `EMAIL_FORMAT` | Email does not match expected format. |
| `PASSWORD_REQUIRED` | Password is `null/undefined` or empty string. |
| `PASSWORD_MIN_LENGTH` | Password is shorter than 8 characters. |
| `PASSWORD_HAS_NUMBER` | Password does not contain at least one digit. |
| `PASSWORD_HAS_SPECIAL` | Password does not contain at least one special character. |
| `PHONE_REQUIRED` | Phone is `null/undefined` or empty after trim. |
| `PHONE_E164_FORMAT` | Phone is not in E.164 format (`+` followed by 8–15 digits; no spaces). |
| `INVALID_TYPE` | Field value is not a string (e.g., number/object). |
| `LENGTH_EXCEEDED` | Max-length guard triggered (email 254, password 128, phone 32). |

# Example Code

```js
// example.js
const { validateEmail, validatePassword, validatePhone } = require("./validation");

// Per-field validation
const email = validateEmail("user@example.com");
const password = validatePassword("Abcdefg1!");
const phone = validatePhone("+14155552671");

// Aggregate in an API-style response shape
const results = { email, password, phone };
const valid = results.email.valid && results.password.valid && results.phone.valid;

console.log(JSON.stringify({ valid, results }, null, 2));
```
