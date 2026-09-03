# Functional Documentation: Login Page

### 1. Standard Authentication (Email/Password)
*   **Description:** Allows registered users to log in using their email address and a secure password.
*   **User Flow:** User enters email and password -> clicks "Sign In" -> System validates credentials -> User is redirected to their Dashboard.
*   **Acceptance Criteria:**
    *   Both email and password fields are mandatory.
    *   Passwords must be masked during input.
    *   On successful authentication, a secure JWT session token is generated.
    *   If credentials do not match the database, display a generic error: "Invalid email or password." (To prevent email enumeration).

### 2. "Remember Me" Functionality
*   **Description:** A checkbox that allows the user's session to persist across browser restarts.
*   **User Flow:** User checks "Remember me" -> logs in -> closes browser -> reopens browser -> user remains logged in.
*   **Acceptance Criteria:**
    *   When checked, the auth token expiration is extended from 1 hour to 30 days.
    *   Token is stored in a secure, `HttpOnly` cookie.

### 3. Third-Party SSO (Google)
*   **Description:** Allows users to bypass manual entry by authenticating via their Google account.
*   **User Flow:** User clicks "Sign in with Google" -> Redirected to Google OAuth prompt -> User authorizes app -> Redirected back and logged in.
*   **Acceptance Criteria:**
    *   Must use standard OAuth 2.0 protocol.
    *   If the user's Google email does not exist in our database, automatically provision a new account.

### 4. Password Recovery
*   **Description:** Provides a way for users to regain access if they forget their password.
*   **User Flow:** User clicks "Forgot password?" -> Redirected to recovery page -> Enters email -> Receives email with a secure link -> Clicks link -> Resets password.
*   **Acceptance Criteria:**
    *   The recovery link must contain a single-use token that expires in 15 minutes.
    *   The system must confirm the email was sent with a generic message: "If an account exists, a reset link has been sent."

### 5. Input Validation & Security Constraints
*   **Rate Limiting:** Lock the account or enforce a CAPTCHA after 5 consecutive failed login attempts within 15 minutes.
*   **Client-Side Validation:** The Email field must enforce a standard email regex format (e.g., `user@domain.com`) before the form can be submitted.
*   **Sanitization:** All inputs must be sanitized to prevent SQL injection and XSS attacks before backend processing.
