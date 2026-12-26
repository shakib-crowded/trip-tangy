interface RecaptchaResponse {
  success: boolean;
  score?: number;
  action?: string;
  hostname?: string;
  challenge_ts?: string;
  "error-codes"?: string[];
}

interface VerifyOptions {
  expectedAction: string;
  minimumScore?: number;
}

export async function verifyRecaptcha(
  token: string,
  {
    expectedAction,
    minimumScore = 0.5,
  }: VerifyOptions
): Promise<boolean> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;

  if (!secretKey || !token) {
    return false;
  }

  try {
    const response = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          secret: secretKey,
          response: token,
        }),
        cache: "no-store",
      }
    );

    if (!response.ok) return false;

    const result: RecaptchaResponse = await response.json();

    return (
      result.success === true &&
      result.action === expectedAction &&
      typeof result.score === "number" &&
      result.score >= minimumScore &&
      result.hostname === process.env.RECAPTCHA_HOSTNAME
    );
  } catch (error) {
    console.error("reCAPTCHA verification error:", error);
    return false;
  }
}