import { LandingPage } from "@/components/LandingPage";
import { getDictionary } from "@/locales";

export default function HomePage() {
  const dict = getDictionary("en");
  return <LandingPage dict={dict} locale="en" />;
}
