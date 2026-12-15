import { NextRequest,NextResponse } from "next/server";
import { searchMovies } from "@/lib/catalog";
export async function GET(request:NextRequest){
 const p=request.nextUrl.searchParams;const q=p.get("q")||"";
 if(q.length>100)return NextResponse.json({error:"Хайлтын үг хэт урт байна."},{status:400});
 const type=p.get("type")==="series"?"series":"movie";
 const page=Math.min(500,Math.max(1,Number(p.get("page")||1)));
 const movies=await searchMovies(q,type,page);
 return NextResponse.json({movies,page,type});
}
