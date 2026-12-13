// Turns Supabase auth errors into plain language.
export function authErrorMessage(error) {
  if (error.name === 'AuthRetryableFetchError' || error.status === 0) {
    return 'Cannot reach the server. Check your connection and try again.'
  }
  switch (error.code) {
    case 'invalid_credentials':
      return 'Wrong email or password.'
    case 'user_already_exists':
    case 'email_exists':
      return 'This email already has an account. Log in instead.'
    case 'weak_password':
      return 'This password is too weak. Choose a longer one.'
    case 'email_address_invalid':
      return 'This email address is not accepted.'
    case 'over_request_rate_limit':
      return 'Too many attempts. Wait a minute and try again.'
    default:
      return 'Something went wrong. Please try again.'
  }
}
