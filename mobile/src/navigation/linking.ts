import * as Linking from "expo-linking";
import type { LinkingOptions } from "@react-navigation/native";
import { linkingConfig, type LinkMode } from "./linkingConfig";
import type { RootStackParamList } from "./types";

/**
 * Shareable resources (mirrors the web routes /leagues/:id, /teams/:id,
 * /sports/football/championships/:id, /players/:id, /users/:id, /chat):
 *
 *   rivalio://league/12
 *   rivalio://championship/4
 *   rivalio://match/league/88        rivalio://match/championship/91
 *   rivalio://team/7
 *   rivalio://player/31              rivalio://user/5
 *   rivalio://chat/19
 *   rivalio://notifications
 *
 * Admins get the same URLs mapped onto their management screens.
 */

// A link opened while signed out is kept and replayed after login.
let pendingUrl: string | null = null;
let initialConsumed = false;

export function rememberPendingLink(url: string | null) {
  if (url) pendingUrl = url;
}

async function initialUrl(): Promise<string | null> {
  if (pendingUrl) {
    const url = pendingUrl;
    pendingUrl = null;
    return url;
  }
  if (initialConsumed) return null;
  initialConsumed = true;
  return Linking.getInitialURL();
}

const prefixes = [Linking.createURL("/"), "rivalio://"];

export function buildLinking(mode: LinkMode): LinkingOptions<RootStackParamList> {
  if (mode === "guest") {
    return {
      prefixes,
      config: linkingConfig("guest"),
      async getInitialURL() {
        const url = await Linking.getInitialURL();
        if (url && !/\/\/(login|register|sports|about-us|faq)?\/?$/.test(url)) rememberPendingLink(url);
        initialConsumed = true;
        return null;
      },
      subscribe(listener) {
        const sub = Linking.addEventListener("url", ({ url }) => {
          rememberPendingLink(url);
          listener(url);
        });
        return () => sub.remove();
      },
    };
  }

  return {
    prefixes,
    getInitialURL: initialUrl,
    config: linkingConfig(mode),
  };
}
