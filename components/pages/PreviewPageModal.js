import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Monitor, RefreshCw, Smartphone, Tablet, X } from "react-feather";

const DEVICE_PRESETS=[
    {id:'phone',label:'HP',width:375,icon:Smartphone},
    {id:'tablet',label:'Tablet',width:768,icon:Tablet},
    {id:'desktop',label:'PC',width:null,icon:Monitor}
];

// Modal preview satu halaman penuh: menggabungkan seluruh component halaman
// (HTML, CSS, dan JS) lalu merendernya di iframe terisolasi.
const PreviewPageModal = (props) => {
    const {show,setShow,title,components}=props;

    const [device,setDevice]=useState('desktop');
    const [reloadKey,setReloadKey]=useState(0);
    const iframeRef=useRef(null);

    const activeDevice=DEVICE_PRESETS.find((preset)=>preset.id===device)||DEVICE_PRESETS[2];

    useEffect(()=>{
        if(show){
            setDevice('desktop');
            setReloadKey(0);
        }
    },[show]);

    useEffect(()=>{
        if(!show){
            return;
        }
        const handleKeyDown=(event)=>{
            if(event.key==='Escape'){
                setShow(false);
            }
        };
        window.addEventListener('keydown',handleKeyDown);
        return ()=>window.removeEventListener('keydown',handleKeyDown);
    },[show,setShow]);

    const {srcDoc,hasContent}=useMemo(()=>{
        if(!show){
            return {srcDoc:'',hasContent:false};
        }

        let cssCustom='';
        let htmlCustom='';
        let jsCustom='';

        (components||[]).forEach((row)=>{
            const component=row?.components||row||{};
            if(component.style){
                cssCustom+=component.style;
            }
            if(component.html){
                htmlCustom+=component.html;
            }
            if(component.script){
                jsCustom+=component.script;
            }
        });

        // Cegah script component menutup tag <script> pembungkus.
        const js=jsCustom.replace(/<\/script/gi,'<\\/script');

        const doc=`<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/css/bootstrap.min.css" rel="stylesheet" />
<link href="https://cdn.jsdelivr.net/npm/@splidejs/splide@4.0.1/dist/css/splide.min.css" rel="stylesheet" />
<link href="https://cdn.jsdelivr.net/npm/locomotive-scroll@4.1.4/dist/locomotive-scroll.min.css" rel="stylesheet" />
<style>
/* Samakan reset dasar dengan styles/globals.css milik halaman publish,
   supaya preview tidak memakai style default Bootstrap (mis. link biru). */
html, body { padding: 0; margin: 0; min-height: 100%; }
body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif; }
a { color: inherit; text-decoration: none; }
* { box-sizing: border-box; }
${cssCustom}
</style>
</head>
<body>
${htmlCustom}
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.1.3/dist/js/bootstrap.bundle.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.10.3/gsap.min.js"></script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.10.3/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@splidejs/splide@4.0.1/dist/js/splide.min.js"></script>
<script>
try {
    if (window.gsap && window.ScrollTrigger) {
        gsap.registerPlugin(ScrollTrigger);
    }
} catch (error) {
    console.warn('Preview GSAP:', error);
}
</script>
<script>${js}</script>
<script>
window.addEventListener('load', function(){
    try {
        if (window.ScrollTrigger) {
            ScrollTrigger.refresh();
        }
    } catch (error) {}
});
</script>
</body>
</html>`;

        return {srcDoc:doc,hasContent:Boolean(htmlCustom||cssCustom||jsCustom)};
    },[show,components]);

    const handleOpenNewTab=()=>{
        if(!srcDoc){
            return;
        }
        const blob=new Blob([srcDoc],{type:'text/html'});
        const url=URL.createObjectURL(blob);
        window.open(url,'_blank','noopener,noreferrer');
        setTimeout(()=>URL.revokeObjectURL(url),60000);
    };

    if(!show){
        return null;
    }

    return (
        <div style={{position:'fixed',inset:0,zIndex:'10000',display:'flex',flexDirection:'column',backgroundColor:'#fff'}}>
            <div className="d-flex align-items-center flex-wrap px-3 py-2 border-bottom bg-light">
                <span className="fw-semibold me-2">Preview Halaman</span>
                <span className="text-muted small text-truncate me-3" style={{maxWidth:'30vw'}}>
                    {title||'Tanpa judul'}
                </span>
                <div className="btn-group btn-group-sm ms-auto me-2" role="group" aria-label="Ukuran tampilan preview halaman">
                    {DEVICE_PRESETS.map((preset)=>{
                        const Icon=preset.icon;
                        const isActive=device===preset.id;
                        return (
                            <button
                                key={preset.id}
                                type="button"
                                className={isActive?'btn btn-primary':'btn btn-outline-secondary'}
                                onClick={()=>setDevice(preset.id)}
                                title={`Tampilan ${preset.label}`}
                                aria-pressed={isActive}
                            >
                                <Icon size={16}/> <span className="d-none d-sm-inline">{preset.label}</span>
                            </button>
                        );
                    })}
                </div>
                <button type="button" className="btn btn-sm btn-outline-secondary me-2" onClick={()=>setReloadKey((value)=>value+1)} disabled={!srcDoc} title="Muat ulang preview">
                    <RefreshCw size={16}/> <span className="d-none d-md-inline">Muat Ulang</span>
                </button>
                <button type="button" className="btn btn-sm btn-outline-primary me-2" onClick={handleOpenNewTab} disabled={!srcDoc} title="Buka preview di tab baru">
                    <ExternalLink size={16}/> <span className="d-none d-md-inline">Tab Baru</span>
                </button>
                <button type="button" className="btn btn-sm btn-secondary" onClick={()=>setShow(false)} title="Tutup preview">
                    <X size={16}/> <span className="d-none d-md-inline">Tutup</span>
                </button>
            </div>
            <div style={{flex:1,minHeight:0,display:'flex',justifyContent:'center',backgroundColor:device==='desktop'?'#fff':'#e9ecef',padding:device==='desktop'?0:'16px',overflow:'auto'}}>
                {hasContent?(
                    <iframe
                        key={`page-preview-${reloadKey}`}
                        ref={iframeRef}
                        title={`Preview halaman ${title||''}`}
                        srcDoc={srcDoc}
                        sandbox="allow-scripts allow-popups allow-forms allow-modals"
                        style={{
                            display:'block',
                            width:activeDevice.width?`${activeDevice.width}px`:'100%',
                            maxWidth:'100%',
                            height:'100%',
                            border:device==='desktop'?0:'1px solid #dee2e6',
                            borderRadius:device==='desktop'?0:'8px',
                            backgroundColor:'#fff',
                            boxShadow:device==='desktop'?'none':'0 2px 12px rgba(0,0,0,0.12)',
                            transition:'width .2s ease'
                        }}
                    />
                ):(
                    <div className="d-flex flex-column align-items-center justify-content-center text-muted p-5">
                        <p className="mb-1 fw-semibold">Halaman ini belum memiliki component.</p>
                        <p className="small mb-0">Tambahkan component terlebih dahulu untuk melihat preview halaman penuh.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default PreviewPageModal;
