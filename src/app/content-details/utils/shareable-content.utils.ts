import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { environment } from '../../../environments/environment';

/**
 * URL absolue de la PWA avec `?ref=native_android|native_ios` pour attribuer
 * les visites issues d'un partage natif (même paramètre `ref` que les partages
 * de la PWA, cf. athena-pwa `buildShareUrl`). Pas de `ref` hors natif (dev web).
 */
export function buildShareUrl(path: string): string {
  const url = new URL(path, environment.webAppUrl);
  const platform = Capacitor.getPlatform();
  if (platform === 'android' || platform === 'ios') {
    url.searchParams.set('ref', `native_${platform}`);
  }
  return url.toString();
}

export function shareContent(key: string, contentId: number, title: string) {
  return Share.share({
    title,
    text: "J'ai trouvé ça sur Athena app: ",
    url: buildShareUrl(`share/${key}/${contentId}`),
    dialogTitle: 'Informes tes amis',
  });
}
