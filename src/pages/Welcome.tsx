import { ArrowRight, Globe, Layers, MapPin } from "lucide-react";
import Logo from "../components/Logo";
import { Button, WalkIcon } from "../components/ui";
import { usePreferences } from "../hooks/usePreferences";
import welcomeIllustration from "../assets/welcome-illustration.png";

export default function Welcome() {
  const { s, settings, update } = usePreferences();

  return (
    <div className="flex min-h-dvh flex-col px-6 pt-7 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header dir="ltr" className="flex items-center justify-between">
        <Logo />
        <button
          type="button"
          onClick={() => update({ language: settings.language === "ar" ? "en" : "ar" })}
          aria-label={s.welcome.switchLanguage}
          className="grid size-10 place-items-center rounded-full border border-ivory-200 bg-ivory-50 text-forest-700 shadow-card transition active:scale-95"
        >
          <Globe className="size-[18px]" />
        </button>
      </header>

      <img src={welcomeIllustration} alt={s.welcome.illustrationAlt} className="mt-6 aspect-[4/3] w-full rounded-[30px] object-cover" />

      <h1 className="mt-7 text-[26px] leading-tight font-normal">{s.welcome.title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-charcoal-500">{s.welcome.text}</p>

      <div className="mt-6 grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-3">
          <MapPin className="size-4 text-forest-700" />
          <p className="mt-2 text-xs font-semibold">{s.welcome.pin}</p>
        </div>
        <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-3">
          <Layers className="size-4 text-forest-700" />
          <p className="mt-2 text-xs font-semibold">{s.welcome.floor}</p>
        </div>
        <div className="rounded-xl border border-ivory-200 bg-ivory-50 p-3">
          <WalkIcon className="text-forest-700" />
          <p className="mt-2 text-xs font-semibold">{s.welcome.walk}</p>
        </div>
      </div>

      <div className="mt-auto pt-10">
        <Button to="/map" full icon={<ArrowRight className="order-last size-4 rtl:rotate-180" />}>
          {s.welcome.start}
        </Button>
        <p className="mt-3 text-center text-xs text-charcoal-500">{s.welcome.privacy}</p>
      </div>
    </div>
  );
}
