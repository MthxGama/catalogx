'use client';

import Script from 'next/script';
import type { StorePixels } from '@/src/types/database';

const GA4_REGEX = /^G-[A-Z0-9]{4,20}$/i;
const GTM_REGEX = /^GTM-[A-Z0-9]{4,20}$/i;
const META_PIXEL_REGEX = /^\d{5,20}$/;

export function StorePixelsScripts({ pixels }: { pixels: StorePixels | null }) {
  if (!pixels) return null;

  const gaId = pixels.google_analytics?.trim() || '';
  const gtmId = pixels.google_tag_manager?.trim() || '';
  const metaId = pixels.facebook_pixel?.trim() || '';

  const validGa = GA4_REGEX.test(gaId) ? gaId : null;
  const validGtm = GTM_REGEX.test(gtmId) ? gtmId : null;
  const validMeta = META_PIXEL_REGEX.test(metaId) ? metaId : null;

  return (
    <>
      {validGa && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(validGa)}`}
            strategy="afterInteractive"
          />
          <Script id="catalogx-ga4" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${validGa}');`}
          </Script>
        </>
      )}

      {validGtm && (
        <Script id="catalogx-gtm" strategy="afterInteractive">
          {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${validGtm}');`}
        </Script>
      )}

      {validMeta && (
        <Script id="catalogx-meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${validMeta}');
fbq('track', 'PageView');`}
        </Script>
      )}
    </>
  );
}
