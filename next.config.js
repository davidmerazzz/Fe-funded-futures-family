/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {},
  async redirects() {
    return [
      {
        source: "/",
        destination: "/login",
        permanent: true,
      },
    ];
  },
  env: {
    NEXTAUTH_SECRET: "codingwith",

    // Dynamically set backend URLs based on the domain or branch
    // NEXT_PUBLIC_ENV: process.env.NEXT_PUBLIC_ENV || 'production',
    // LOCAL_BASE_URI: process.env.NEXT_PUBLIC_ENV === 'staging'
    //   ? 'https://backend-demo.tradersevolvetest.com'
    //   : 'https://backend.fundedfuturesfamily.com',

    // LOCAL_BASE_URI: "https://backend.tradersevolvetest.com",

    LOCAL_BASE_URI: (() => {
      const environment = process.env.NEXT_PUBLIC_ENV;

      console.log("NEXT_PUBLIC_ENV:", environment);

      // if (environment === "staging" || environment === "local") {
      // return "https://backend.tradersevolvetest.com"; // Staging
      // }

      return "https://backend.fundedfuturesfamily.com"; // Default to production
    })(),

  },
  images: {
    domains: ["13.49.113.131"], // Add your hostname here
  },
};

module.exports = nextConfig;
