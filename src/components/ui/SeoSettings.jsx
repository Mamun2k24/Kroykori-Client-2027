import React,{useEffect,useState} from "react";
import { Search, Globe, Link2, Image, Save, RefreshCw, AlertCircle, CheckCircle2, Settings2, ArrowUpRight } from "lucide-react";
import { toast } from "react-toastify";
import { useAdminSeo } from "../../hooks/useSeoSettings";
const keys=["metaTitle","metaDescription","keywords","ogTitle","ogDescription","ogImage","siteName","logoUrl"];
const initial={...Object.fromEntries(keys.map(k=>[k,""])),noindex:false};
const pages=[["/","Homepage"],["/all-product","All Products"],["/categories","Categories"],["/about","About"],["/contact","Contact"]];
const getMessage=e=>e?.response?.data?.message||e?.message||"Something went wrong.";
function Field({name,label,value,onChange,placeholder="",hint,area=false,max,recommended}){
  const count=Array.from(value||"").length;
  const cls="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";
  return <label className="block space-y-1.5">
    <span className="text-sm font-semibold text-slate-800">{label}</span>
    {area?<textarea className={cls+" min-h-[102px] resize-y"} name={name} value={value} onChange={onChange} placeholder={placeholder} maxLength={max}/>:<input className={cls} name={name} value={value} onChange={onChange} placeholder={placeholder} maxLength={max}/>}
    <span className="flex justify-between gap-3 text-xs text-slate-500"><span>{hint}</span>{max&&<span className={"whitespace-nowrap "+(recommended&&count>recommended?"text-amber-700":"")}>{count}{recommended?" / ~"+recommended:" / "+max}</span>}</span>
  </label>;
}
function Editor({path,onDirtyChange}){
  const {data,isLoading,isError,error,refetch,save,reset}=useAdminSeo(path);
  const [form,setForm]=useState(initial),[dirty,setDirty]=useState(false);
  useEffect(()=>{
    if(!data||dirty)return;
    setForm({...initial,...Object.fromEntries(keys.map(k=>[k,data.settings?.[k]||""])),noindex:data.settings?.noindex===true});
  },[data,dirty]);
  useEffect(()=>{onDirtyChange(dirty);},[dirty,onDirtyChange]);
  const busy=save.isPending||reset.isPending;
  if(isLoading)return <div className="rounded-xl border bg-white p-8 text-sm text-slate-500">Loading SEO settings…</div>;
  if(isError&&!data)return <div className="rounded-xl border border-red-200 bg-white p-6 text-sm text-red-700 flex flex-col gap-3"><AlertCircle size={19}/>{getMessage(error)}<button onClick={()=>refetch()} className="self-start rounded-lg border px-3 py-2 font-semibold">Retry</button></div>;
  if(!data)return null;
  const defaults=data.defaults;
  const site=path==="/"?form.siteName||defaults.siteName:defaults.siteName;
  const title=form.metaTitle||(path==="/"?defaults.metaTitle.replace(defaults.siteName,()=>site):defaults.metaTitle);
  const description=form.metaDescription||(path==="/"?defaults.metaDescription.replace(defaults.siteName,()=>site):defaults.metaDescription);
  const image=form.ogImage||defaults.ogImage;
  const canonical=defaults.canonicalUrl;
  const change=e=>{const {name,value}=e.target;setForm(p=>({...p,[name]:value}));setDirty(true);};
  const apply=result=>{
    setForm({...initial,...Object.fromEntries(keys.map(k=>[k,result.settings?.[k]||""])),noindex:result.settings?.noindex===true});
    setDirty(false);
  };
  async function onSave(e){
    e.preventDefault();
    if(form.noindex&&!data.settings?.noindex&&!window.confirm("This page may be removed from Google Search. Continue?"))return;
    try{apply(await save.mutateAsync({path,...form}));toast.success("SEO settings saved");}catch(e){toast.error(getMessage(e));}
  }
  async function onReset(){
    if(!window.confirm("Remove custom SEO settings for this page and restore automatic defaults?"))return;
    try{apply(await reset.mutateAsync());toast.success("Automatic SEO restored");}catch(e){toast.error(getMessage(e));}
  }
  return <form onSubmit={onSave}>
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(320px,0.70fr)]">
      <div className="space-y-5 min-w-0">
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex gap-3 items-center border-b border-slate-100 p-5"><div className="bg-orange-50 text-orange-600 h-10 w-10 rounded-lg grid place-items-center"><Search size={20}/></div><div><h2 className="font-bold text-slate-900">Search metadata</h2><p className="text-xs text-slate-500">Override automatic metadata for this page.</p></div></div>
          <fieldset disabled={busy} className="space-y-5 p-5">
            {path==="/"&&<Field name="siteName" label="Website / brand name" value={form.siteName} onChange={change} placeholder={defaults.siteName} max={80}/>}
            <Field name="metaTitle" label="Meta title" value={form.metaTitle} onChange={change} placeholder={defaults.metaTitle} max={200} recommended={60} hint="Aim for a concise, unique title."/>
            <Field name="metaDescription" label="Meta description" value={form.metaDescription} onChange={change} placeholder={defaults.metaDescription} max={500} recommended={160} area hint="Summarize the page in natural language."/>
            <Field name="keywords" label="Keywords / tags" value={form.keywords} onChange={change} placeholder="gadgets, online shopping Bangladesh" max={600} hint="Comma separated. Google does not use meta keywords for ranking."/>
            <div><div className="flex items-center gap-2 text-sm font-semibold text-slate-800"><Link2 size={15}/> Canonical URL (automatic)</div><div className="mt-2 rounded-lg bg-slate-50 border p-3 break-all text-xs text-slate-600">{canonical}</div><p className="mt-1 text-xs text-slate-500">Uses your configured storefront domain and page path.</p></div>
            <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3"><input type="checkbox" checked={form.noindex} onChange={e=>{setForm(p=>({...p,noindex:e.target.checked}));setDirty(true);}} className="mt-1 accent-orange-600"/><span><strong className="text-sm text-slate-800">Hide this page from search (noindex)</strong><span className="block text-xs text-slate-500 mt-1">Leave unchecked for public pages that should appear in Google.</span></span></label>
          </fieldset>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex gap-3 items-center border-b border-slate-100 p-5"><div className="bg-sky-50 text-sky-700 h-10 w-10 rounded-lg grid place-items-center"><Image size={20}/></div><div><h2 className="font-bold text-slate-900">Social sharing & brand</h2><p className="text-xs text-slate-500">Facebook, WhatsApp and X link previews.</p></div></div>
          <fieldset disabled={busy} className="p-5 space-y-5">
            <Field name="ogTitle" label="Social share title" value={form.ogTitle} onChange={change} placeholder={title} max={200}/>
            <Field name="ogDescription" label="Social share description" value={form.ogDescription} onChange={change} placeholder={description} max={500} area/>
            <Field name="ogImage" label="Social image URL" value={form.ogImage} onChange={change} placeholder="https://.../share-image.jpg" max={2048} hint="Use a public image, ideally 1200 × 630 px."/>
            {path==="/"&&<Field name="logoUrl" label="Organization logo URL" value={form.logoUrl} onChange={change} placeholder="https://.../logo.png" max={2048} hint="Used for Organization schema; favicon stays in General Settings."/>}
          </fieldset>
        </section>
      </div>
      <aside className="space-y-5 min-w-0 xl:sticky xl:top-5 self-start">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-5"><h2 className="font-bold text-slate-900 flex items-center gap-2"><Globe size={18} className="text-orange-600"/> Google preview</h2><span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] text-slate-500">Illustrative</span></div>
          <div className="rounded-lg border border-slate-200 p-4 space-y-2">
            <div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full border bg-slate-50 grid place-items-center text-slate-500"><Globe size={17}/></div><div className="min-w-0"><p className="text-sm font-semibold text-slate-800 truncate">{site}</p><p className="text-xs text-slate-500 truncate">{canonical}</p></div></div>
            <div className="text-lg leading-snug text-[#1a0dab] break-words line-clamp-2">{title}</div>
            <p className="text-sm text-slate-600 leading-relaxed break-words line-clamp-3">{description}</p>
          </div>
          <div className="mt-4 flex gap-2 text-xs leading-relaxed text-slate-500"><AlertCircle className="shrink-0" size={15}/>Google can choose a different title or snippet. These are preview guidelines, not exact display limits.</div>
          {form.noindex&&<div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Search indexing is disabled for this page.</div>}
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 font-bold text-slate-900">Social link preview</h2>
          <div className="rounded-lg border border-slate-200 overflow-hidden">
            {/^https?:\/\//i.test(image||"")?<img key={image} src={image} onError={e=>{e.currentTarget.style.display="none";}} alt="Social sharing image" className="aspect-[1.91/1] w-full object-cover bg-slate-100"/>:<div className="aspect-[1.91/1] grid place-items-center bg-slate-100 text-slate-400"><Image size={32}/></div>}
            <div className="p-3 bg-slate-50"><p className="text-xs uppercase tracking-wide text-slate-500 truncate">{site}</p><p className="mt-1 font-semibold text-slate-900 break-words line-clamp-2">{form.ogTitle||title}</p><p className="mt-1 text-xs text-slate-600 break-words line-clamp-2">{form.ogDescription||description}</p></div>
          </div>
        </section>
        <section className="rounded-xl border border-slate-200 bg-white p-5 text-sm">
          <h2 className="font-bold text-slate-900 mb-3">Technical SEO</h2>
          <div className="flex items-center gap-2 text-slate-600"><CheckCircle2 size={16} className="text-emerald-600"/> Automatic URL & structured data</div>
          <a className="mt-3 flex gap-2 items-center text-orange-700 hover:underline" href={canonical?new URL("/sitemap.xml",canonical).href:"#"} target="_blank" rel="noreferrer">View sitemap (after deployment) <ArrowUpRight size={13}/></a>
          <a className="mt-3 flex gap-2 items-center text-orange-700 hover:underline" href="https://search.google.com/search-console" target="_blank" rel="noreferrer">Google Search Console <ArrowUpRight size={13}/></a>
          <a className="mt-3 flex gap-2 items-center text-orange-700 hover:underline" href="https://search.google.com/test/rich-results" target="_blank" rel="noreferrer">Rich Results Test <ArrowUpRight size={13}/></a>
        </section>
      </aside>
    </div>
    <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <button disabled={busy} type="submit" className="inline-flex gap-2 items-center rounded-lg bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white text-sm font-semibold px-5 py-2.5"><Save size={16}/>{save.isPending?"Saving…":"Save changes"}</button>
      <button disabled={busy} type="button" onClick={onReset} className="inline-flex gap-2 items-center rounded-lg border px-4 py-2.5 text-sm font-semibold text-slate-700 disabled:opacity-50"><RefreshCw size={15}/>Reset automatic SEO</button>
      <span className="text-xs text-slate-500">{dirty?"Unsaved changes":data.settings?.updatedAt?"Saved "+new Date(data.settings.updatedAt).toLocaleString():"Automatic defaults"}</span>
    </div>
  </form>;
}
export default function SeoSettings(){
  const [path,setPath]=useState("/"),[custom,setCustom]=useState("");
  const [instance,setInstance]=useState(0),[dirtyPage,setDirtyPage]=useState(false);
  const open=p=>{if(p===path)return; if(dirtyPage&&!window.confirm("Switch page? Unsaved changes on the current page will be discarded."))return;setDirtyPage(false);setPath(p);setInstance(i=>i+1);};
  const openCustom=e=>{e.preventDefault();const raw=custom.trim();if(!/^\/(?:product-details\/[a-f0-9]{24}|category\/[^/?#]+(?:\/[^/?#]+)?|shop\/[^/?#]+)\/?$/i.test(raw)){toast.error("Enter a product, category or shop path, not a full URL.");return;}open(raw.replace(/\/+$/,""));};
  return <div className="mx-auto max-w-[1440px] px-3 py-5 md:px-3 space-y-5">
    <div className="flex items-center gap-3"><div className="h-11 w-11 grid place-items-center rounded-xl bg-orange-100 text-orange-700"><Settings2 size={23}/></div><div><h1 className="text-2xl font-bold text-slate-900">SEO Settings</h1><p className="text-sm text-slate-500">Manage search appearance and sharing previews.</p></div></div>
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap gap-2">{pages.map(([p,label])=><button type="button" key={p} onClick={()=>open(p)} className={"rounded-lg border px-3 py-2 text-sm font-semibold "+(p===path?"border-orange-300 bg-orange-50 text-orange-700":"border-slate-200 text-slate-600 hover:bg-slate-50")}>{label}</button>)}</div>
      <form onSubmit={openCustom} className="flex flex-wrap gap-2"><input value={custom} onChange={e=>setCustom(e.target.value)} placeholder="/product-details/… or /category/…" aria-label="Product, category or shop page path" className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"/><button type="submit" className="rounded-lg bg-slate-800 text-white px-4 py-2 text-sm font-semibold">Open page</button></form>
      <p className="text-xs text-slate-500 break-all">Editing: <span className="font-semibold">{path}</span></p>
    </div>
    <Editor key={path+"-"+instance} path={path} onDirtyChange={setDirtyPage}/>
  </div>;
}
