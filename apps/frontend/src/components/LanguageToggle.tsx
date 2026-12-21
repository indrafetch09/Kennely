import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import type { SupportedLang } from '@/i18n';

const LANGUAGES: { code: SupportedLang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'id', label: 'ID' },
];

export function LanguageToggle() {
  const { i18n } = useTranslation();
  const current = i18n.language === 'id' ? 'id' : 'en';

  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
      {LANGUAGES.map(({ code, label }) => (
        <Button
          key={code}
          size="sm"
          variant={current === code ? 'default' : 'outline'}
          className="cursor-pointer font-pixel text-xs"
          onClick={() => i18n.changeLanguage(code)}
          aria-pressed={current === code}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
