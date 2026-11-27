import type { Metadata } from "next"
import TrendsClient from "../TrendsClient"
export const metadata: Metadata = {title:"Compare Property Areas | PlotVisitor",description:"Compare approved property listing counts and asking prices across Pakistani areas."}
export default function Page(){return <TrendsClient view="compare"/>}
