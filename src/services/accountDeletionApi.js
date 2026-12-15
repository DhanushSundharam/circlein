const DEFAULT_ASIA_SOUTH1_BASE = 'https://asia-south1-gnngng-8f8cb.cloudfunctions.net';
const DEFAULT_US_CENTRAL1_BASE = 'https://us-central1-gnngng-8f8cb.cloudfunctions.net';

function getEndpointBases() {
  const override =
    typeof window !== 'undefined' && window.__CIRCLEIND_DELETION_ENDPOINTS__
      ? window.__CIRCLEIND_DELETION_ENDPOINTS__
      : null;

  return {
    asiaSouth1:
      override?.asiaSouth1 ||
      import.meta.env?.VITE_FUNCTIONS_ASIA_SOUTH1 ||
      DEFAULT_ASIA_SOUTH1_BASE,
    usCentral1:
      override?.usCentral1 ||
      import.meta.env?.VITE_FUNCTIONS_US_CENTRAL1 ||
      DEFAULT_US_CENTRAL1_BASE,
  };
}

export function normalizeIndianMobile(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  const last10 = digits.length >= 10 ? digits.slice(-10) : digits;
  if (!/^[6-9]\d{9}$/.test(last10)) {
    return null;
  }
  return {
    last10,
    e164: `+91${last10}`,
    masked: `+91 ••••••${last10.slice(-4)}`,
  };
}

export function getOrCreateWebDeviceId() {
  const fallback = () => `web_del_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  if (typeof window === 'undefined') {
    return 'web_del_ssr_placeholder';
  }
  try {
    const key = 'circleind_web_del_device_id';
    const existing = window.sessionStorage.getItem(key);
    if (existing && existing.length >= 8 && existing.length <= 128) {
      return existing;
    }
    const generated =
      typeof window.crypto?.randomUUID === 'function'
        ? `web_del_${window.crypto.randomUUID().replace(/-/g, '')}`
        : fallback();
    window.sessionStorage.setItem(key, generated);
    return generated;
  } catch {
    return fallback();
  }
}

async function callHttpsCallable(baseUrl, functionName, data) {
  const url = `${String(baseUrl).replace(/\/+$/, '')}/${functionName}`;
  let response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data }),
    });
  } catch {
    const netErr = new Error(
      'Unable to reach CircleInd servers. Check your internet connection and try again.'
    );
    netErr.reasonCode = 'NETWORK_ERROR';
    throw netErr;
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok || json?.error) {
    const errPayload = json?.error || {};
    const reasonCode =
      errPayload?.details?.reasonCode ||
      errPayload?.status ||
      `HTTP_${response.status}`;
    const err = new Error(
      errPayload.message ||
        'Request could not be completed. Please try again or email circleindrive@gmail.com.'
    );
    err.reasonCode = reasonCode;
    err.status = errPayload.status;
    err.details = errPayload.details;
    throw err;
  }

  return json?.result ?? json?.data ?? {};
}

export async function sendDeletionOtp({ phoneNumber, deviceInstallId }) {
  const { asiaSouth1 } = getEndpointBases();
  return callHttpsCallable(asiaSouth1, 'sendOtpMsg91', {
    phoneNumber,
    deviceInstallId,
    purpose: 'account_deletion',
  });
}

export async function retryDeletionOtp({ challengeId, deviceInstallId }) {
  const { asiaSouth1 } = getEndpointBases();
  return callHttpsCallable(asiaSouth1, 'retryOtpMsg91', {
    challengeId,
    deviceInstallId,
  });
}

export async function verifyDeletionOtp({ challengeId, otp, deviceInstallId }) {
  const { asiaSouth1 } = getEndpointBases();
  return callHttpsCallable(asiaSouth1, 'verifyOtpMsg91', {
    challengeId,
    otp,
    deviceInstallId,
  });
}

export async function submitAccountDeletion({
  otpProof,
  deviceInstallId,
  phoneNumber,
  confirmDeletion,
}) {
  const { usCentral1 } = getEndpointBases();
  return callHttpsCallable(usCentral1, 'deleteAccountVerified', {
    otpProof,
    deviceInstallId,
    phoneNumber,
    confirmDeletion,
    source: 'web_delete_account',
  });
}
