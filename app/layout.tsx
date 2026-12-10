import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import "./ui.css";
import "./polish.css";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "./fonts.css";
import Theme from "./theme";
import Language from "./language";
import "./locale.css";
export const metadata: Metadata = {metadataBase:new URL("https://ungarov.com"),title:{default:"Jasur Ungarov — Software Engineer & Founder",template:"%s | Jasur Ungarov"},description:"Software engineering, digital products and ventures."};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en" suppressHydrationWarning><body><a className="skip" href="#main">Skip to content</a><header><nav className="wrap nav"><Link className="brand" href="/">JU <span>Jasur Ungarov</span></Link><div className="links">{["About","Ventures","Projects","Experience","Writing","Resume"].map(n=><Link key={n} href={"/"+n.toLowerCase()}>{n}</Link>)}</div><Language/><Theme/><Link className="button small" href="/contact">Contact ↗</Link></nav></header><main id="main">{children}</main><footer className="wrap footer"><span>Jasur Ungarov</span><a href="https://github.com/jasurungarov">GitHub ↗</a><Link href="/contact">Contact ↗</Link></footer></body></html>}