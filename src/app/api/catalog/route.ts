import { NextRequest, NextResponse } from "next/server";
import { getCatalog } from "@/lib/catalog";
export async function GET(request:NextRequest){
 const params=request.nextUrl.searchParams;
 const type=params.get("type")==="series"?"series":"movie";
 const kind=(params.get("kind")||"popular").slice(0,32);
 const page=Math.min(500,Math.max(1,Number(params.get("page")||1)));
 const catalog=await getCatalog(kind,type,page);
 return NextResponse.json(catalog,{headers:{"Cache-Control":"public, s-maxage=1800, stale-while-revalidate=86400"}});
}
