import "./consent.css";
import AnalyticsChoice from "./AnalyticsChoice";
import type {ReactNode} from "react";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";
import "@/styles/base.css";
import "@/styles/scene.css";
import "@/styles/orbit.css";
import "./atlas.css";
export const metadata={verification:{google:"uY7wxODqIrjIdbolBI7yCkIUK_ipHo6vka1nrins688"},metadataBase:new URL("https://www.fableseo.com"),applicationName:"FableSEO"};
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body>{children}<AnalyticsChoice/></body></html>}