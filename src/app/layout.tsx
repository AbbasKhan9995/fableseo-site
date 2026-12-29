import type {ReactNode} from "react";
import "@fontsource-variable/manrope/index.css";
import "./globals.css";
import "@/styles/base.css";
import "@/styles/scene.css";
import "@/styles/orbit.css";
import "./atlas.css";
export const metadata={metadataBase:new URL("https://www.fableseo.com"),applicationName:"FableSEO"};
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body>{children}</body></html>}