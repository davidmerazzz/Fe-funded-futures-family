import Script from "next/script";

export default function Head() {
  return (
    <>
      <title>Funded Futures Family</title>
      <meta content="width=device-width, initial-scale=1" name="viewport" />
      <link rel="icon" href="/assets/img/favicon.ico" />

      {/* <script src="https://worthypayments.transactiongateway.com/token/Collect.js"
        data-tokenization-key="ymqUKSEAKyQt33wCJ6wS264SwzY7H288"></script> */}

      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.2.1/css/all.min.css" precedence="default" />

      <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet" />

      <link
        href="https://fonts.googleapis.com/css2?family=Diplomata+SC&family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap"
        rel="stylesheet"
      />
      {/* <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet"></link> */}
      <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons/font/bootstrap-icons.css" rel="stylesheet"></link>

      <script async src="https://static.affiliatly.com/v3/affiliatly_subdomain.js?affiliatly_code=AF-1069685"></script>

      {/* <Script
        id="google-tag-manager"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s);j.async=true;j.src="https://set.app.fundedfuturesfamily.com/73haiuvfrjg.js?"+i;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','2a2=aWQ9R1RNLTVOV1g4UVo5&page=1');
          `,
        }}
      /> */}

      {/* Google Tag Manager */}
      <Script
        id="google-tag-manager"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-5NWX8QZ9');
          `,
        }}
      />
      {/* End Google Tag Manager */}

      <Script
        id="hyros-script"
        strategy="afterInteractive"
        src={`https://210994.t.hyros.com/v1/lst/universal-script?ph=465b91f9230e0af2d22997b3be6805a73a4c26530ca63011161d01c65834c510&tag=!clicked&ref_url=${encodeURIComponent(
          typeof window !== "undefined" ? window.location.href : ""
        )}`}
      />

      {/* <script async src="https://static.affiliatly.com/v3/affiliatly.js?affiliatly_code=AF-1069685"></script> */}

      {/* <script async type="text/javascript" src="https://jstest.authorize.net/v1/Accept.js"></script> */}

      {/* <link href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap" rel="stylesheet" /> */}
    </>
  );
}
