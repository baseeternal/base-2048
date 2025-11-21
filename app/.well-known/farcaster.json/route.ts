import { withValidManifest } from "@coinbase/onchainkit/minikit";
import { minikitConfig } from "../../../minikit.config";

export async function GET() {
  const config = {
    ...minikitConfig,
    name: 'Base 2048',
    iconUrl: 'https://base.org/favicon.ico',
    homeUrl: 'https://base.org', 
    imageUrl: 'https://base.org/og-image.png',
    buttonTitle: 'Play 2048',
    splashImageUrl: 'https://base.org/splash.png',
    splashBackgroundColor: '#111111',
    webhookUrl: 'https://base.org/api/webhook',
  };

  return Response.json(withValidManifest(config));
}