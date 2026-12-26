declare global {
  interface Window {
    grecaptcha: {
      ready: (callback: () => void) => void;
      execute: (
        siteKey: string,
        options: { action: string }
      ) => Promise<string>;
    };
  }
}

export async function getRecaptchaToken(
  action: string
): Promise<string> {
  const siteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

  if (!siteKey) {
    throw new Error("reCAPTCHA site key is missing.");
  }

  if (typeof window === "undefined" || !window.grecaptcha) {
    throw new Error("reCAPTCHA is not loaded. Please try again.");
  }

  return new Promise((resolve, reject) => {
    window.grecaptcha.ready(async () => {
      try {
        const token = await window.grecaptcha.execute(siteKey, {
          action,
        });

        resolve(token);
      } catch {
        reject(new Error("reCAPTCHA verification failed."));
      }
    });
  });
}