import { notFound } from "next/navigation";
import { Poppins } from "next/font/google";
import "../globals.css";
import TranslationProvider from "../TranslationProvider";
import initTranslations from "../i18n";
import Providers from "../Providers";
import { StaticValuesProvider } from "../StaticValuesContext";
import { getStaticValues } from "../serverUtil";
import i18nConfig from "@/i18nConfig";
import { joinKeywords } from "@/lib/metaKeywords";

const poppins = Poppins({
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  subsets: ["latin"],
});

export const generateMetadata = async ({
  params,
}: {
  params: Promise<{ locale: string }>;
}) => {
  const { locale } = await params;
  if (!i18nConfig.locales.includes(locale)) notFound();
  const { t } = await initTranslations(locale, i18nNamespaces);
  return {
    title: t("AppName"),
    description: "visualize traffic safety data in Halton Region",
    keywords: joinKeywords(t("MetaKeywords", { returnObjects: true })),
  };
};

const i18nNamespaces = ["translations", "staticValues"];

export default async function RootLayout(
  props: Readonly<{
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
  }>,
) {
  const params = await props.params;

  const { locale } = params;

  if (!i18nConfig.locales.includes(locale)) notFound();

  const { children } = props;

  const { t: translate, resources } = await initTranslations(
    locale,
    i18nNamespaces,
  );
  const staticValues = await getStaticValues(translate);

  return (
    <html lang={locale}>
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
          integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY="
          crossOrigin=""
        />
      </head>
      <body className={poppins.className}>
        <TranslationProvider
          namespaces={i18nNamespaces}
          locale={locale}
          resources={resources}
        >
          <StaticValuesProvider staticValues={staticValues}>
            <Providers>{children}</Providers>
          </StaticValuesProvider>
        </TranslationProvider>
        {/* <span style={{marginLeft: '8px'}}>
              <b>Note:</b> HRPS data does duplicate cases, and often provides inaccurate & different locations. Map markers indicate the incident occured in the general vicinity.
            </span> */}
      </body>
    </html>
  );
}
