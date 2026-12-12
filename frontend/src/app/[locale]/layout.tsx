import "@radix-ui/themes/styles.css";
import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import NavigationBar from "./navigation-bar";
import Footer from "./footer";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import PageLanguage from "@/components/page-language";
import Breadcrumbs from "./breadcrumbs";
import RouteAnnouncer from "./route-announcer";

const badgePath = "/accessibility-aaa.jpg";
// Display the badge only when the official image is included in public/.
const hasAccessibilityBadge = existsSync(join(process.cwd(), "public", badgePath));

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const messages = await getMessages();
  const accessibilityTrans = await getTranslations("Accessibility");

  return (
    <NextIntlClientProvider messages={messages}>
      <PageLanguage />
      <a id="skip-to-content" href="#main-content" className="skip-link">{accessibilityTrans("skip_to_content")}</a>
      <RouteAnnouncer />
      <div style={{ minHeight: "calc(100vh)" }}>
        <NavigationBar />
        <main id="main-content" tabIndex={-1} className="container mx-auto mb-20">
          <a href="#main-content" accessKey="c" className="accesskey-anchor">::: {accessibilityTrans("main_content")}</a>
          <Breadcrumbs />
          {children}
        </main>
      </div>
      <Footer>
        {hasAccessibilityBadge && (
          <a href="https://accessibility.moda.gov.tw/Applications/Detail?category=20261116021814" className="inline-block">
            <Image
              src={badgePath}
              alt={accessibilityTrans("aaa_badge_alt")}
              width={88}
              height={31}
              className="w-[88px] h-[31px] max-w-none"
              unoptimized
            />
          </a>
        )}
      </Footer>
    </NextIntlClientProvider>
  );
}
