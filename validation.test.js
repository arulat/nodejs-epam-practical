// validation.test.js
const {
    validateEmail,
    validatePassword,
    validatePhone,
} = require("./validation");

describe("validateEmail", () => {
    test.each([
        ["valid email", "user@example.com"],
        ["valid email with plus", "user+tag@example.com"],
        ["valid email with trimming", "  user@example.com  "],
    ])("%s", (_name, input) => {
        const res = validateEmail(input);
        expect(res).toEqual({ valid: true, errors: [] });
    });

    test.each([
        ["null -> required", null, "EMAIL_REQUIRED"],
        ["undefined -> required", undefined, "EMAIL_REQUIRED"],
        ["empty -> required", "", "EMAIL_REQUIRED"],
        ["whitespace-only -> required", "   ", "EMAIL_REQUIRED"],
    ])("%s", (_name, input, code) => {
        const res = validateEmail(input);
        expect(res.valid).toBe(false);
        expect(res.errors).toHaveLength(1);
        expect(res.errors[0].code).toBe(code);
    });

    test.each([
        ["double @ -> format", "user@@example.com", "EMAIL_FORMAT"],
        ["missing @ -> format", "not-an-email", "EMAIL_FORMAT"],
        ["spaces inside -> format", "user @example.com", "EMAIL_FORMAT"],
    ])("%s", (_name, input, code) => {
        const res = validateEmail(input);
        expect(res.valid).toBe(false);
        expect(res.errors[0].code).toBe(code);
    });

    test.each([
        ["number -> invalid type", 123, "INVALID_TYPE"],
        ["object -> invalid type", { a: 1 }, "INVALID_TYPE"],
    ])("%s", (_name, input, code) => {
        const res = validateEmail(input);
        expect(res.valid).toBe(false);
        expect(res.errors).toHaveLength(1);
        expect(res.errors[0].code).toBe(code);
    });

    test("length exceeded -> LENGTH_EXCEEDED", () => {
        const input = "a".repeat(300) + "@example.com"; // definitely > 254
        const res = validateEmail(input);
        expect(res.valid).toBe(false);
        expect(res.errors).toHaveLength(1);
        expect(res.errors[0].code).toBe("LENGTH_EXCEEDED");
    });
});

describe("validatePassword", () => {
    test.each([
        ["valid password", "Abcdefg1!"],
        ["valid password with spaces (no trim)", "  Abcdefg1!  "],
        ["valid password with various specials", "Zz9$word"],
    ])("%s", (_name, input) => {
        const res = validatePassword(input);
        expect(res).toEqual({ valid: true, errors: [] });
    });

    test.each([
        ["null -> required", null, "PASSWORD_REQUIRED"],
        ["undefined -> required", undefined, "PASSWORD_REQUIRED"],
        ["empty -> required", "", "PASSWORD_REQUIRED"],
    ])("%s", (_name, input, code) => {
        const res = validatePassword(input);
        expect(res.valid).toBe(false);
        expect(res.errors[0].code).toBe(code);
    });

    test.each([
        ["too short and missing number+special -> multiple errors", "abc", ["PASSWORD_MIN_LENGTH", "PASSWORD_HAS_NUMBER", "PASSWORD_HAS_SPECIAL"]],
        ["missing number only", "Abcdefg!", ["PASSWORD_HAS_NUMBER"]],
        ["missing special only", "Abcdefg1", ["PASSWORD_HAS_SPECIAL"]],
        ["min length ok but missing both number and special", "Abcdefgh", ["PASSWORD_HAS_NUMBER", "PASSWORD_HAS_SPECIAL"]],
    ])("%s", (_name, input, expectedCodes) => {
        const res = validatePassword(input);
        expect(res.valid).toBe(false);
        const codes = res.errors.map((e) => e.code);
        expectedCodes.forEach((c) => expect(codes).toContain(c));
    });

    test.each([
        ["number -> invalid type", 123, "INVALID_TYPE"],
        ["object -> invalid type", { a: 1 }, "INVALID_TYPE"],
    ])("%s", (_name, input, code) => {
        const res = validatePassword(input);
        expect(res.valid).toBe(false);
        expect(res.errors).toHaveLength(1);
        expect(res.errors[0].code).toBe(code);
    });

    test("length exceeded -> LENGTH_EXCEEDED", () => {
        const input = "x".repeat(200); // > 128
        const res = validatePassword(input);
        expect(res.valid).toBe(false);
        expect(res.errors).toHaveLength(1);
        expect(res.errors[0].code).toBe("LENGTH_EXCEEDED");
    });
});

describe("validatePhone", () => {
    test.each([
        ["valid E.164", "+14155552671"],
        ["valid E.164 with trimming", "  +447911123456  "],
        ["valid E.164 minimal allowed (8 digits)", "+12345678"],
    ])("%s", (_name, input) => {
        const res = validatePhone(input);
        expect(res).toEqual({ valid: true, errors: [] });
    });

    test.each([
        ["null -> required", null, "PHONE_REQUIRED"],
        ["undefined -> required", undefined, "PHONE_REQUIRED"],
        ["empty -> required", "", "PHONE_REQUIRED"],
        ["whitespace-only -> required", "   ", "PHONE_REQUIRED"],
    ])("%s", (_name, input, code) => {
        const res = validatePhone(input);
        expect(res.valid).toBe(false);
        expect(res.errors).toHaveLength(1);
        expect(res.errors[0].code).toBe(code);
    });

    test.each([
        ["missing plus", "14155552671", "PHONE_E164_FORMAT"],
        ["contains spaces", "+12 345", "PHONE_E164_FORMAT"],
        ["contains parentheses", "+1(415)5552671", "PHONE_E164_FORMAT"],
        ["too long digits (16 after +)", "+1234567890123456", "PHONE_E164_FORMAT"],
    ])("%s", (_name, input, code) => {
        const res = validatePhone(input);
        expect(res.valid).toBe(false);
        expect(res.errors).toHaveLength(1);
        expect(res.errors[0].code).toBe(code);
    });

    test.each([
        ["number -> invalid type", 123, "INVALID_TYPE"],
        ["object -> invalid type", { a: 1 }, "INVALID_TYPE"],
    ])("%s", (_name, input, code) => {
        const res = validatePhone(input);
        expect(res.valid).toBe(false);
        expect(res.errors).toHaveLength(1);
        expect(res.errors[0].code).toBe(code);
    });

    test("length exceeded -> LENGTH_EXCEEDED (guard before format)", () => {
        const input = "+123456789012345678901234567890123"; // > 32 chars
        const res = validatePhone(input);
        expect(res.valid).toBe(false);
        expect(res.errors).toHaveLength(1);
        expect(res.errors[0].code).toBe("LENGTH_EXCEEDED");
    });
});
