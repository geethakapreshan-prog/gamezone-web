// Site-wide settings. Edit this file, then run `npm run build`.
export default {
  name: 'GameZone',
  tagline: 'Free online games, no downloads',
  description: 'Play free browser games instantly: action, racing, puzzle, arcade, skill and 2-player.',
  url: 'https://gamezone.fun', // no trailing slash (canonical URLs + sitemap)
  contactEmail: 'geethakapreshan@gmail.com',
  perPage: 48,                // games per listing page
  newWithinDays: 30,          // "New" tag window, measured from build date
  popularPlays: 50000,        // "Popular" tag threshold

  ads: {
    preview: false,           // true = dashed placeholders while no publisher ID is set. false = no slots at all
    extraAdsTxt: [],          // ads.txt lines given to you by game distributors, one string each
    client: '',               // AdSense publisher ID, e.g. 'ca-pub-1234567890123456'
    slots: {                  // ad unit IDs (digits) from the AdSense dashboard
      leaderboard: '',
      infeed: '',
      belowPlayer: '',
      sidebar: ''
    },
    h5GamesAds: false,        // true only once your account is approved for AdSense H5 Games Ads
    testMode: true            // adds data-adbreak-test="on" to H5 Games Ads; set false in production
  },

  categories: [
    { slug: 'action', name: 'Action', emoji: '⚔️', color: '#ff5d73' },
    { slug: 'racing', name: 'Driving & Racing', emoji: '🏎️', color: '#ff9f1c' },
    { slug: 'puzzle', name: 'Puzzle', emoji: '🧩', color: '#8f7bff' },
    { slug: 'arcade', name: 'Arcade', emoji: '🕹️', color: '#19c3b1' },
    { slug: 'skill', name: 'Skill', emoji: '🎯', color: '#4da3ff' },
    { slug: '2-player', name: '2-Player', emoji: '👥', color: '#e86bd8' }
  ]
};
