import { useEffect, useRef } from 'react';
import { Heart } from 'lucide-react';

const HOSTED_BUTTON_ID = import.meta.env.VITE_PAYPAL_HOSTED_BUTTON_ID;
const SDK_SRC = 'https://www.paypalobjects.com/donate/sdk/donate-sdk.js';

let sdkPromise;
const loadPayPalDonateSdk = () => {
  if (window.PayPal?.Donation?.Button) return Promise.resolve(window.PayPal);
  sdkPromise ??= new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SDK_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(window.PayPal), { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }
    const script = document.createElement('script');
    script.src = SDK_SRC;
    script.charset = 'UTF-8';
    script.async = true;
    script.onload = () => resolve(window.PayPal);
    script.onerror = reject;
    document.head.appendChild(script);
  });
  return sdkPromise;
};

export default function DonateButton({ hidden = false }) {
  const sdkHostRef = useRef(null);

  useEffect(() => {
    if (!HOSTED_BUTTON_ID) return undefined;
    let cancelled = false;
    const host = sdkHostRef.current;
    if (!host) return undefined;

    loadPayPalDonateSdk()
      .then((PayPal) => {
        if (cancelled || !host || !PayPal?.Donation?.Button) return;
        host.innerHTML = '';
        PayPal.Donation.Button({
          env: 'production',
          hosted_button_id: HOSTED_BUTTON_ID,
          image: {
            src: 'https://www.paypalobjects.com/en_US/i/btn/btn_donateCC_LG.gif',
            alt: 'Donate with PayPal button',
            title: 'PayPal - The safer, easier way to pay online!',
          },
        }).render(host);
      })
      .catch(() => {
        // Si el SDK es bloqueado por un adblocker, el botón usa el enlace directo como respaldo
      });

    return () => {
      cancelled = true;
      if (host) host.innerHTML = '';
    };
  }, []);

  if (!HOSTED_BUTTON_ID) return null;

  const openPayPalModal = () => {
    const sdkTrigger = sdkHostRef.current?.querySelector('img, button, a');
    if (sdkTrigger) {
      sdkTrigger.click();
      return;
    }
    window.open(
      `https://www.paypal.com/donate/?hosted_button_id=${HOSTED_BUTTON_ID}`,
      '_blank',
      'noopener,noreferrer',
    );
  };

  return (
    <div className="relative inline-flex items-center">
      <div
        ref={sdkHostRef}
        aria-hidden="true"
        className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0"
      />
      <button
        type="button"
        tabIndex={hidden ? -1 : 0}
        aria-label="Apoyar el proyecto con PayPal"
        title="Apoyar el proyecto vía PayPal"
        onClick={openPayPalModal}
        className="btn glass inline-flex items-center gap-1.5 !px-3.5 !py-1.5 text-xs opacity-75 transition-all duration-300 ease-out hover:border-accent hover:text-accent hover:opacity-100"
      >
        <Heart size={13} className="shrink-0 text-accent" />
        <span>Apoyar el proyecto</span>
      </button>
    </div>
  );
}
