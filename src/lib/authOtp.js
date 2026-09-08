export const OTP_MIN_LENGTH = 6
export const OTP_MAX_LENGTH = 10

export function normalizeOtpInput(value) {
  return String(value || '').replace(/\D/g, '').trim()
}

export function isValidOtpFormat(value) {
  const code = normalizeOtpInput(value)
  return code.length >= OTP_MIN_LENGTH && code.length <= OTP_MAX_LENGTH
}
