import { setCalFinish } from "../../components/cal";
import "@fontsource-variable/instrument-sans";
import "@fontsource/instrument-serif";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "./index.css";
import * as React from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Toaster } from "../../components/feedback";
import { Kit } from "./kit";
import { CollegeScreen, HomeScreen, OnboardingScreen, SignInScreen } from "./screens";

const PAGES = { kit: Kit, home: HomeScreen, "sign-in": SignInScreen, onboarding: OnboardingScreen, college: CollegeScreen } as const;
type Page = keyof typeof PAGES;

function usePage(): Page {
  const read = () => (location.hash.replace(/^#\/?/, "") || "kit") as Page;
  const [page, setPage] = React.useState<Page>(read);
  React.useEffect(() => {
    const on = () => {
      setPage(read());
    };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return page in PAGES ? page : "kit";
}

// ?finish=flat or ?finish=glass shows the other Cal finishes on every screen (for comparing)
{
  const f = new URLSearchParams(location.search).get("finish");
  if (f === "flat" || f === "glass" || f === "satin" || f === "soft") setCalFinish(f);
}

function App() {
  const page = usePage();
  const Page = PAGES[page];
  return (
    <MotionConfig reducedMotion="user">
      {/* screens cross-fade with a small rise; the old one leaves faster than the new one arrives */}
      <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
        <motion.div
          key={page}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }}
        >
          <Page />
        </motion.div>
      </AnimatePresence>
      <Toaster />
    </MotionConfig>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
