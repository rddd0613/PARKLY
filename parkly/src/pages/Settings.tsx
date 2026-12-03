import type { ReactNode } from "react";
import { Globe, Moon } from "lucide-react";
import Logo from "../components/Logo";
import { Badge, Card, Eyebrow, PageHeader, Segmented, Toggle } from "../components/ui";
import { usePreferences } from "../hooks/usePreferences";
import type { DistanceUnit, Language, Theme } from "../types";

function Row({ title, hint, icon, children }: { title: string; hint?: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-2.5">
        {icon && (
          <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-mint-100 text-forest-700">{icon}</span>
        )}
        <div className="min-w-0">
          <p className="text-sm font-semibold">{title}</p>
          {hint && <p className="text-xs text-charcoal-500">{hint}</p>}
        </div>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

export default function Settings() {
  const { s, settings, update } = usePreferences();

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title={s.settings.title} />

      <div className="space-y-6 px-5 pb-8">
        <section>
          <Eyebrow className="mb-2">{s.settings.location}</Eyebrow>
          <Card>
            <Row title={s.settings.highAccuracy} hint={s.settings.highAccuracyHint}>
              <Toggle
                label={s.settings.highAccuracy}
                checked={settings.highAccuracy}
                onChange={(highAccuracy) => update({ highAccuracy })}
              />
            </Row>
          </Card>
        </section>

        <section>
          <Eyebrow className="mb-2">{s.settings.appearance}</Eyebrow>
          <Card className="divide-y divide-ivory-200">
            <Row title={s.settings.theme} icon={<Moon className="size-4" />}>
              <Segmented<Theme>
                value={settings.theme}
                onChange={(theme) => update({ theme })}
                options={[
                  { value: "light", label: s.settings.light },
                  { value: "dark", label: s.settings.dark },
                  { value: "auto", label: s.settings.auto },
                ]}
              />
            </Row>
            <Row title={s.settings.language} icon={<Globe className="size-4" />}>
              <Segmented<Language>
                value={settings.language}
                onChange={(language) => update({ language })}
                options={[
                  { value: "en", label: "English" },
                  { value: "ar", label: "العربية" },
                ]}
              />
            </Row>
          </Card>
        </section>

        <section>
          <Eyebrow className="mb-2">{s.settings.units}</Eyebrow>
          <Card>
            <Row title={s.settings.walkingDistance} hint={s.settings.walkingDistanceHint}>
              <Segmented<DistanceUnit>
                value={settings.unit}
                onChange={(unit) => update({ unit })}
                options={[
                  { value: "meters", label: s.settings.meters },
                  { value: "feet", label: s.settings.feet },
                ]}
              />
            </Row>
          </Card>
        </section>

        <section>
          <Eyebrow className="mb-2">{s.settings.about}</Eyebrow>
          <Card>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-3">
                <Logo />
                <span className="font-mono text-xs text-charcoal-500">v0.1.0</span>
              </span>
              <Badge>{s.settings.localFirst}</Badge>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-charcoal-500">{s.settings.aboutText}</p>
          </Card>
        </section>
      </div>
    </div>
  );
}
