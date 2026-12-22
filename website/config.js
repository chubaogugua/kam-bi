/* Kam BI settings. Fill these in once you have your Supabase and Stripe accounts.
   See "Set up sign-in and payments.txt". Leave a value empty to switch that part off. */
window.KAMBI_CONFIG = {
  // Supabase: Project Settings > API
  supabaseUrl: 'https://tdremtpzeewhrzukdwcd.supabase.co',          // for example 'https://abcdefgh.supabase.co'
  supabaseAnonKey: 'sb_publishable_PyCsaZAbE0Q5cSzyAIKN1g_WvhIi1-r',      // the "anon public" key (safe to put in the app)

  // Extra sign-in buttons to show, once each is set up in Supabase: 'google', 'azure' (Microsoft), 'apple'
  providers: [],

  // Where people come back to after signing in with Google, Microsoft or Apple
  siteUrl: 'https://kam-bi.netlify.app/',              // your website address, for example 'https://kambi.netlify.app/'

  // Stripe: Payment Links (Product catalogue > Payment Links)
  stripeLinks: {
    pro: '',                // for example 'https://buy.stripe.com/...'
    premium: ''
  },
  // Stripe: Settings > Billing > Customer portal > "Login link"
  stripePortal: '',

  // Prices shown on the Plans screen (they must match your Stripe prices)
  prices: { pro: '£8', premium: '£18' }
};
