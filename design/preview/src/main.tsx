import "@fontsource-variable/plus-jakarta-sans";
import "./index.css";
import * as React from "react";
import { createRoot } from "react-dom/client";
import { MotionConfig } from "motion/react";
import { Toaster } from "../../components/feedback";
import { Kit } from "./kit";
import { HomeScreen, OnboardingScreen, SignInScreen } from "./screens";

const PAGES = { kit: Kit, home: HomeScreen, "sign-in": SignInScreen, onboarding: OnboardingScreen } as const;
type Page = keyof typeof PAGES;

function usePage(): Page {
  const read = () => (location.hash.replace(/^#\/?/, "") || "kit") as Page;
  const [page, setPage] = React.useState<Page>(read);
  React.useEffect(() => {
    const on = () => {
      setPage(read());
      window.scrollTo(0, 0);
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return page in PAGES ? page : "kit";
}

function App() {
  const page = usePage();
  const Page = PAGES[page];
  return (
    <MotionConfig reducedMotion="user">
      <Page />
      <Toaster />
    </MotionConfig>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
