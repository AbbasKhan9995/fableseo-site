import {authorized,list,types,find,preview} from "@/lib/store";
import {Prose,Cover} from "../Library";
export const dynamic="force-dynamic";
export const metadata={title:"FableSEO Studio",robots:{index:false,follow:false}};
const names:Record<string,string>={post:"Blog",service:"Services",project:"Portfolio",case:"Case studies",testimonial:"Testimonials",price:"Pricing",enquiry:"Enquiries"};
export default async function Studio({searchParams}:{searchParams:Promise<Record<string,string>>}){
 const q=await searchParams;
 if(!await authorized())return <main className="atlas studio login"><form className="fields panel" action="/manage" method="post"><div className="eyebrow">FableSEO Studio</div><h1>Sign in</h1><label>Admin access key<input required name="key" autoComplete="current-password" type="password"/></label>{q.error&&<p role="alert">Sign in failed. Check the key or try later.</p>}<button name="action" value="login" className="pill">Sign in ↗</button><a href="/">Return to website</a></form></main>;
 const kind=[...types,"enquiry"].includes(q.tab)?q.tab:"post";
 const items=await list(kind,true),x=q.edit?items.find(i=>i.id===q.edit):undefined;
 const link="/admin?tab="+kind;
 const editing=q.edit&&kind!=="enquiry"&&(x||q.edit==="new");
 return <main className="atlas studio"><div className="wrap dashboard"><div className="row"><a href="/" className="logo">FableSEO / Studio</a><form method="post" action="/manage"><button name="action" value="logout">Sign out ↗</button></form></div>
 <nav className="topics">{Object.entries(names).map(([k,n])=><a key={k} aria-current={k===kind?"page":undefined} href={"/admin?tab="+k}>{n}</a>)}</nav>
 {preview&&<p className="localNote">Private preview · Publishing only updates this laptop.</p>}
 <div className="row"><h2>{names[kind]}</h2>{editing?<a href={link}>← Return to list</a>:kind!=="enquiry"&&<a className="pill" href={link+"&edit=new"}>+ New entry</a>}</div>
 {q.saved&&<p role="status">Saved as {q.saved}.</p>}
 {editing?<div className="editLayout"><form className="fields panel" action="/manage" encType="multipart/form-data" method="post">
 <input type="hidden" name="kind" value={kind}/><input type="hidden" name="id" value={x?.id||""}/><input type="hidden" name="updated" value={x?.updated||""}/>
 <label>Title<input required name="title" defaultValue={x?.title} maxLength={160}/></label>
 <label>URL slug<input required name="slug" defaultValue={x?.slug} placeholder="topic-map-example" pattern="[a-z0-9]+(-[a-z0-9]+)*" maxLength={160}/></label>
 <label>Category or label<input name="category" defaultValue={x?.category} maxLength={80}/></label>
 <label>Summary<textarea required rows={3} name="summary" defaultValue={x?.summary} maxLength={600}/></label>
 <label>Content · Use ## for headings and - for lists<textarea name="body" rows={14} required defaultValue={x?.body} maxLength={80000}/></label>
 <label>Featured image · JPEG, PNG or WebP up to 3 MB<input type="file" name="cover" accept="image/png,image/jpeg,image/webp"/></label>
 <label>Image description<input name="alt" defaultValue={x?.alt}/></label>
 {x?.image&&<label><input type="checkbox" name="remove"/> Remove current image</label>}
 {["post","service"].includes(kind)&&<><label>SEO title<input name="seo" defaultValue={x?.seo}/></label><label>Meta description<textarea name="description" defaultValue={x?.description} maxLength={320}/></label></>}
 <div className="row"><button name="action" value="draft">{x?.state==="published"?"Unpublish to draft":"Save draft"}</button><button className="pill" name="action" value="published">{preview?"Publish locally":"Publish"}</button></div></form>
 <aside><h3>Last saved version</h3>{x?<><Cover item={x} n={0}/><h3>{x.title}</h3><p>{x.summary}</p><Prose text={x.body}/></>:<p>Save a draft, then reopen it to review the content. Use a unique slug and describe any uploaded image.</p>}</aside></div>:
 <div className="entries">{!items.length&&<p>No entries yet.</p>}{items.map(i=><div key={i.id} className="entry"><div><span className="small">{i.state} · {i.updated.slice(0,10)}</span><h3>{i.title}</h3>{kind==="enquiry"&&<><a href={"mailto:"+i.summary}>{i.summary}</a><p>{i.description} · {i.category}</p><p>{i.body}</p></>}</div>
 <form method="post" action="/manage"><input type="hidden" name="id" value={i.id}/>{kind==="enquiry"?["new","replied","closed"].map(a=><button key={a} name="action" value={a}>{a}</button>):<><a href={link+"&edit="+i.id}>Edit ↗</a>{i.state!=="archived"&&<button name="action" value="archive">Archive</button>}</>}</form></div>)}</div>}
 <div className="reports"><strong>Reporting</strong> <a href="https://analytics.google.com/analytics/web/#/a422130215p571890446/reports/intelligenthome">Open GA4 ↗</a> <a href="https://search.google.com/search-console?resource_id=https%3A%2F%2Fwww.fableseo.com%2F">Open Search Console ↗</a></div>
 </div></main>
}
