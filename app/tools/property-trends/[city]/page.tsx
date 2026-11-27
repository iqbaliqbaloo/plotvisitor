import type { Metadata } from "next"
import TrendsClient from "../TrendsClient"
const titleCity = (s: string) => s.replace(/-/g," ").replace(/\b\w/g,c=>c.toUpperCase())
export async function generateMetadata({params}:{params:Promise<{city:string}>}):Promise<Metadata>{const {city}=await params; return {title:`${titleCity(decodeURIComponent(city))} Property Trends | PlotVisitor`,description:`View approved listings and asking-price insights for ${titleCity(decodeURIComponent(city))}.`}}
export default async function Page({params}:{params:Promise<{city:string}>}) {const {city}=await params;return <TrendsClient view="city" initialCity={titleCity(decodeURIComponent(city))}/>}
