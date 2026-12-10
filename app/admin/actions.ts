"use server";
import {auth} from "@clerk/nextjs/server";
import {entrySchema,readEntries,writeEntries} from "../../lib/store";
import {revalidatePath} from "next/cache";
async function authorize(){const {userId}=await auth();if(!userId||!process.env.ADMIN_USER_ID||userId!==process.env.ADMIN_USER_ID)throw new Error("Forbidden")}
export async function save(form:FormData){await authorize();const entry=entrySchema.parse({slug:form.get("slug"),title:form.get("title"),summary:form.get("summary"),body:form.get("body"),kind:form.get("kind"),published:form.get("published")==="on"});const entries=await readEntries();await writeEntries([...entries.filter(e=>e.slug!==entry.slug||e.kind!==entry.kind),entry]);revalidatePath("/", "layout")}
export async function remove(form:FormData){await authorize();const entries=await readEntries();await writeEntries(entries.filter(e=>e.slug!==form.get("slug")||e.kind!==form.get("kind")));revalidatePath("/", "layout")}