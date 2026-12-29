import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

// Les tokens `--rm-*` changent avec `.app-dark` : un seul jeu de valeurs sert aux deux modes.
const token = (name: string): string => `var(--rm-${name})`;

const scale = (name: string, steps: readonly number[]): Record<number, string> =>
  Object.fromEntries(steps.map((step) => [step, token(`primitive-${name}-${Math.min(step, 900)}`)]));

// Échelle neutre : PrimeNG choisit le palier clair ou sombre selon `color-scheme`.
const surface = (lin: number, ardoise: number): string =>
  `light-dark(${token(`primitive-lin-${lin}`)}, ${token(`primitive-ardoise-${ardoise}`)})`;

const overlay = (shadow: string, borderRadius: string) => ({
  background: token('bg-surface'),
  borderColor: token('border-subtle'),
  color: token('text-primary'),
  shadow: token(shadow),
  borderRadius: token(borderRadius),
});

const severityButton = (state: string) => {
  const background = token(`state-${state}`);
  const hover = `color-mix(in srgb, ${background} 88%, ${token('text-primary')})`;

  return {
    background,
    hoverBackground: hover,
    activeBackground: hover,
    borderColor: background,
    hoverBorderColor: hover,
    activeBorderColor: hover,
    color: token('bg-surface'),
    hoverColor: token('bg-surface'),
    activeColor: token('bg-surface'),
    focusRing: { color: background },
  };
};

const neutralButton = {
  background: token('bg-surface-soft'),
  hoverBackground: token('highlight-bg'),
  activeBackground: token('highlight-bg'),
  borderColor: token('bg-surface-soft'),
  hoverBorderColor: token('highlight-bg'),
  activeBorderColor: token('highlight-bg'),
  color: token('text-primary'),
  hoverColor: token('highlight-text'),
  activeColor: token('highlight-text'),
};

// Variantes `text` et `outlined` : couleur de l'état sur le fond de la page, fond doux au survol.
const textButton = (state: string) => ({
  color: token(`state-${state}`),
  hoverBackground: token(`state-${state}-bg`),
  activeBackground: token(`state-${state}-bg`),
});

const outlinedButton = (state: string) => ({ ...textButton(state), borderColor: token(`state-${state}`) });

const neutralTextButton = {
  color: token('text-secondary'),
  hoverBackground: token('bg-surface-hover'),
  activeBackground: token('bg-surface-hover'),
};

const toastSeverity = (state: string) => ({
  background: token(`state-${state}-bg`),
  borderColor: token(`state-${state}`),
  color: token(`state-${state}`),
  detailColor: token('text-primary'),
  shadow: token('shadow-md'),
  closeButton: {
    hoverBackground: token('bg-surface-hover'),
    focusRing: { color: token(`state-${state}`) },
  },
});

const messageSeverity = (state: string) => ({
  ...toastSeverity(state),
  outlined: { color: token(`state-${state}`), borderColor: token(`state-${state}`) },
  simple: { color: token(`state-${state}`) },
});

const statusTag = (state: string) => ({ background: token(`state-${state}-bg`), color: token(`state-${state}`) });

const statusBadge = (state: string) => ({ background: token(`state-${state}`), color: token('bg-surface') });

export const RmPreset = definePreset(Aura, {
  semantic: {
    primary: {
      ...scale('rose', [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950]),
      color: token('accent-primary'),
      contrastColor: token('text-on-accent'),
      hoverColor: token('accent-primary-hover'),
      activeColor: token('accent-primary-hover'),
    },
    surface: {
      0: token('primitive-lin-0'),
      50: surface(50, 50),
      100: surface(100, 100),
      200: surface(200, 200),
      300: surface(300, 300),
      400: token('primitive-ardoise-400'),
      500: token('primitive-ardoise-500'),
      600: token('primitive-ardoise-600'),
      700: token('primitive-ardoise-700'),
      800: token('primitive-ardoise-800'),
      900: token('primitive-ardoise-850'),
      950: token('primitive-ardoise-950'),
    },
    focusRing: { width: '3px', style: 'solid', color: token('border-focus'), offset: '1px' },
    highlight: {
      background: token('highlight-bg'),
      focusBackground: token('highlight-bg'),
      color: token('highlight-text'),
      focusColor: token('highlight-text'),
    },
    text: {
      color: token('text-primary'),
      hoverColor: token('text-primary'),
      mutedColor: token('text-muted'),
      hoverMutedColor: token('text-secondary'),
    },
    content: {
      background: token('bg-surface'),
      hoverBackground: token('bg-surface-hover'),
      borderColor: token('border-subtle'),
      color: token('text-primary'),
      hoverColor: token('text-primary'),
    },
    formField: {
      borderRadius: token('radius-md'),
      paddingX: '0.95rem',
      paddingY: '0.62rem',
      focusRing: { width: '3px', style: 'solid', color: token('border-focus'), offset: '0' },
      background: token('bg-surface'),
      disabledBackground: token('state-disabled-bg'),
      filledBackground: token('bg-page'),
      filledHoverBackground: token('bg-surface-hover'),
      filledFocusBackground: token('bg-surface'),
      borderColor: token('border-control'),
      hoverBorderColor: token('border-control-hover'),
      focusBorderColor: token('border-focus'),
      invalidBorderColor: token('state-danger'),
      color: token('text-primary'),
      disabledColor: token('state-disabled-text'),
      placeholderColor: token('text-muted'),
      invalidPlaceholderColor: token('state-danger'),
      floatLabelColor: token('text-muted'),
      floatLabelFocusColor: token('accent-primary'),
      floatLabelActiveColor: token('text-muted'),
      floatLabelInvalidColor: token('state-danger'),
      iconColor: token('text-muted'),
    },
    overlay: {
      select: overlay('shadow-md', 'radius-md'),
      popover: overlay('shadow-md', 'radius-md'),
      modal: overlay('shadow-lg', 'radius-xl'),
    },
  },
  components: {
    button: {
      root: {
        borderRadius: token('radius-pill'),
        paddingX: '1.35rem',
        paddingY: '0.65rem',
        label: { fontWeight: '700' },
        secondary: neutralButton,
        success: severityButton('success'),
        info: severityButton('info'),
        warn: severityButton('warning'),
        danger: severityButton('danger'),
      },
      outlined: {
        secondary: { ...neutralTextButton, borderColor: token('border-strong') },
        success: outlinedButton('success'),
        info: outlinedButton('info'),
        warn: outlinedButton('warning'),
        danger: outlinedButton('danger'),
      },
      text: {
        secondary: neutralTextButton,
        success: textButton('success'),
        info: textButton('info'),
        warn: textButton('warning'),
        danger: textButton('danger'),
      },
    },
    card: {
      root: { borderRadius: token('radius-lg'), shadow: token('shadow-sm') },
      body: { padding: token('space-6'), gap: token('space-3') },
      title: { fontSize: token('text-lg'), fontWeight: '700' },
      subtitle: { color: token('text-secondary') },
    },
    multiselect: { chip: { borderRadius: token('radius-pill') } },
    autocomplete: { chip: { borderRadius: token('radius-pill') } },
    datepicker: {
      panel: { borderRadius: token('radius-lg'), padding: token('space-4') },
      date: { borderRadius: '50%' },
    },
    datatable: {
      headerCell: {
        background: token('bg-page'),
        hoverBackground: token('bg-surface-soft'),
        color: token('text-secondary'),
      },
    },
    dialog: {
      header: { padding: '1.5rem 1.75rem 0.75rem' },
      content: { padding: '0.5rem 1.75rem 1.5rem' },
      footer: { padding: '0.75rem 1.75rem 1.5rem' },
    },
    toast: {
      root: { borderRadius: token('radius-md') },
      success: toastSeverity('success'),
      info: toastSeverity('info'),
      warn: toastSeverity('warning'),
      error: toastSeverity('danger'),
    },
    tag: {
      root: {
        borderRadius: token('radius-pill'),
        fontSize: token('text-xs'),
        fontWeight: '700',
        padding: '0.25rem 0.75rem',
      },
      primary: { background: token('highlight-bg'), color: token('highlight-text') },
      secondary: { background: token('bg-surface-soft'), color: token('text-primary') },
      success: statusTag('success'),
      info: statusTag('info'),
      warn: statusTag('warning'),
      danger: statusTag('danger'),
    },
    message: {
      root: { borderRadius: token('radius-md') },
      success: messageSeverity('success'),
      info: messageSeverity('info'),
      warn: messageSeverity('warning'),
      error: messageSeverity('danger'),
    },
    badge: {
      success: statusBadge('success'),
      info: statusBadge('info'),
      warn: statusBadge('warning'),
      danger: statusBadge('danger'),
    },
    toggleswitch: {
      // Éteint, l'interrupteur doit rester visible (3:1) comme la bordure d'un champ.
      root: { background: token('border-control'), hoverBackground: token('border-control-hover') },
      handle: { background: token('bg-surface'), hoverBackground: token('bg-surface') },
    },
    checkbox: { root: { borderRadius: token('radius-xs') } },
  },
});
