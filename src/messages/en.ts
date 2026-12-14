export const en = {
  brand: {
    name: "Caliber",
    tagline: "Get into the right US college.",
    subtitle:
      "Build your college list, plan every deadline, find aid for international students and raise your SAT, all in one place.",
    collegeBoardDisclaimer:
      "SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, Caliber.",
    nonAdmissionDisclaimer:
      "Fit and profile strength reflect readiness against published data, not your chance of admission.",
    notVerified: "Not verified",
  },
  auth: {
    heading: "Sign in to Caliber",
    subheading: "Use Google or a 6-digit email code to continue.",
    googleButton: "Continue with Google",
    emailButton: "Continue with email",
    emailPlaceholder: "you@example.com",
    sendCodeButton: "Send 6-digit code",
    resendIn: (seconds: number) => `Resend in ${seconds} s`,
    resendReady: "Send new code",
    wrongCode: "That code didn't match. Try again or get a new one.",
    expiredCode: "That code expired. Request a new 6-digit code.",
    tooManyTries: "Too many attempts. Wait 10 minutes before trying again.",
    disposableEmail:
      "Please use a permanent personal or school email address rather than a disposable inbox.",
    termsLine: "By continuing you agree to the Terms and Privacy Policy.",
    ageLine: "You must be 13 or older.",
  },
  onboarding: {
    title: "Let's set up your starting college plan",
    subtitle: "Five quick questions (~45 seconds) so you can see 9 matched US colleges immediately.",
    ageGateLabel: "I confirm that I am 13 years of age or older.",
    ageGateRequired: "You must be 13 or older to create a Caliber account.",
    budgetPrivacy:
      "I only use this to find colleges you can afford. Nobody else sees it — not even parents on shared links.",
  },
  home: {
    title: "Home",
    checklistTitle: "Stage 2 setup checklist",
    checklistSubtitle:
      "Complete these quick steps whenever you're ready to sharpen your fit scores.",
    matchesTitle: "9 matched colleges for your profile",
    matchesSubtitle:
      "Balanced across Reach, Match, and Safety using your current academic, major, and aid profile.",
  },
  nav: {
    home: "Home",
    apply: "Apply",
    prepare: "Prepare",
    colleges: "Colleges",
    explore: "Explore",
    list: "My list",
    compare: "Compare",
    applications: "Applications",
    deadlines: "Deadlines",
    essays: "Essays",
    money: "Money",
    sat: "SAT",
    satPractice: "Practice",
    satTests: "Tests",
    satReview: "Review",
    satProgress: "Progress",
    profile: "Profile",
    cal: "Cal",
    settings: "Settings",
    plan: "Plan & billing",
    parent: "Parent access",
  },
} as const;
