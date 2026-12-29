import Work from "./Work";
export const metadata={title:"SEO Portfolio | Abbas Khan at FableSEO",description:"Explore an interactive semantic topic map and the technical SEO and Analytics setup behind FableSEO.",alternates:{canonical:"/portfolio"}};
import {Page, Extras} from "../Library";
export const dynamic="force-dynamic";
export default function Portfolio(){return <Page><Work/><Extras kind="project" title="Selected projects"/><Extras kind="case" title="Case studies"/></Page>}