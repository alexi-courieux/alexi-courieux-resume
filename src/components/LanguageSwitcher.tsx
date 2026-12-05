import { FC } from "react";
import { useI18n } from "../hooks/useI18n";
import { Box, ButtonBase, Tooltip } from "@mui/material";
import { buildLanguageUrl } from "../utils/languageUrl";

const LanguageSwitcher: FC = () => {
    const { t, i18n, languages } = useI18n();

    const handleChange = (language: string) => {
        if (language === i18n.language) {
            return;
        }
        void i18n.changeLanguage(language);
        document.documentElement.lang = language;
        globalThis.history.replaceState(null, '', buildLanguageUrl(language, true));
    };

    return (
        <Box
            role="group"
            aria-label={t("language.label")}
            sx={{ display: 'inline-flex', p: '3px', gap: '2px', borderRadius: 1, border: 1, borderColor: 'divider' }}
        >
            {languages.map((language) => {
                const selected = language.key === i18n.language;
                return (
                    <Tooltip key={language.key} title={t(`language.to.${language.key}`)}>
                    <ButtonBase
                        lang={language.key}
                        onClick={() => handleChange(language.key)}
                        aria-pressed={selected}
                        aria-label={language.nativeName}
                        sx={{
                            px: 1.5, py: 0.75, minWidth: 44, borderRadius: '6px', fontSize: '0.9rem', fontWeight: 700,
                            textTransform: 'uppercase', transition: 'background-color .2s, color .2s',
                            bgcolor: selected ? 'primary.main' : 'transparent',
                            color: selected ? 'primary.contrastText' : 'text.secondary',
                            '&:hover': { bgcolor: selected ? 'primary.main' : 'action.hover', color: selected ? 'primary.contrastText' : 'text.primary' },
                        }}
                    >
                        {language.key}
                    </ButtonBase>
                    </Tooltip>
                );
            })}
        </Box>
    );
};

export default LanguageSwitcher;
