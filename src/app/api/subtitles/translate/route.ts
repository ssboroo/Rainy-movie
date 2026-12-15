import { NextRequest,NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const MAX_CHARS=24000;
function parseSubtitle(text:string){
 const normalized=text.replace(/^\\uFEFF/,"").replace(/\\r/g,"").trim();
 if(!normalized||normalized.length>MAX_CHARS)throw new Error("Хадмалын хэмжээ хоосон эсвэл хэт том байна.");
 const blocks=normalized.split(/\\n\\s*\\n/);
 if(blocks.length>500)throw new Error("Нэг удаад 500-аас олон хадмал мөр боловсруулах боломжгүй.");
 const parsed=blocks.map(block=>{
  const lines=block.split("\\n");
  const timeIndex=lines.findIndex(line=>line.includes("-->"));
  if(timeIndex<0)return null;
  if(!/^\\d{2}:\\d{2}:\\d{2}[,.]\\d{3}\\s+-->\\s+\\d{2}:\\d{2}:\\d{2}[,.]\\d{3}/.test(lines[timeIndex]))throw new Error("SRT timestamp формат буруу байна.");
  return {lines,timeIndex};
 });
 if(parsed.some(x=>!x))throw new Error("Зарим subtitle block timestamp-гүй байна.");
 return parsed as {lines:string[];timeIndex:number}[];
}
export async function POST(request:NextRequest){
 const supabase=await createSupabaseServerClient();
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return NextResponse.json({error:"AI хадмал ашиглахын тулд нэвтэрнэ үү."},{status:401});
 const apiKey=process.env.OPENAI_API_KEY;
 if(!apiKey)return NextResponse.json({error:"AI орчуулгын серверийн түлхүүр тохируулаагүй байна."},{status:503});
 const body=await request.json().catch(()=>null);
 if(typeof body?.srt!=="string")return NextResponse.json({error:"SRT текст шаардлагатай."},{status:400});
 let blocks:{lines:string[];timeIndex:number}[];
 try{blocks=parseSubtitle(body.srt);}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"SRT формат буруу."},{status:400});}
 const texts=blocks.map(b=>b.lines.slice(b.timeIndex+1).join("\\n"));
 const prompt=texts.map((t,i)=>`[${i}] ${t}`).join("\\n");
 try{
  const response=await fetch("https://api.openai.com/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json","Authorization":`Bearer ${apiKey}`},body:JSON.stringify({model:process.env.OPENAI_SUBTITLE_MODEL||"gpt-4o-mini",temperature:0.2,messages:[{role:"system",content:"Translate subtitle dialogue into natural, concise Mongolian Cyrillic. Preserve meaning, speaker intent, names, and tone. Return only one line per input item using exactly [index] translated text. Do not add commentary. Keep each input item as one subtitle block."},{role:"user",content:prompt}]})});
  if(!response.ok)return NextResponse.json({error:"AI үйлчилгээ түр хугацаанд ажиллахгүй байна."},{status:502});
  const data=await response.json();const output=String(data.choices?.[0]?.message?.content||"");
  const translated=new Map<number,string>();
  for(const line of output.split("\\n")){const match=line.match(/^\\[(\\d+)\\]\\s?(.*)$/);if(match)translated.set(Number(match[1]),match[2]);}
  if(translated.size!==blocks.length)return NextResponse.json({error:"AI хариуны мөрийн тоо таарахгүй байна. Дахин оролдоно уу."},{status:502});
  const result=blocks.map((b,i)=>[...b.lines.slice(0,b.timeIndex+1),translated.get(i)||texts[i]].join("\\n")).join("\\n\\n");
  return NextResponse.json({srt:result,translated_blocks:blocks.length});
 }catch{return NextResponse.json({error:"AI орчуулгын холболт амжилтгүй."},{status:502});}
}
