import { t } from './i18n';

export const words = {
  tooShort: "The new password needs at least 12 characters.",
  shortHint: "Shorter than {min} characters.",
  password: {
    none: "No password yet",
    noneHint: "Set one to lock the app.",
  },
  tokens: {
    none: "No token yet",
    noneHint: t("tokens.noneHint"),
  },
  notLocal: { title: "Signed in through {name}", reason: "Two-factor is set at {name}." },
};
