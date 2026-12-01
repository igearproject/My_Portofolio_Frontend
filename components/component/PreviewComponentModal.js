import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { ArrowDown, ArrowUp, ExternalLink, Monitor, Pause, Play, RefreshCw, Smartphone, Tablet, Zap } from "react-feather";

import Alert from "../Alert";
import supportError from "../../services/supportError";

const DEVICE_PRESETS=[
    {id:'phone',label:'HP',width:375,icon:Smartphone},
    {id:'tablet',label:'Tablet',width:768,icon:Tablet},
    {id:'desktop',label:'PC',width:null,icon:Monitor}
];

// Script kecil di dalam iframe: melaporkan posisi scroll ke parent dan
// menerima perintah scroll dari kontrol preview.
const SCROLL_BRIDGE=`
(function(){
    var auto={running:false,raf:null,direction:1,lastTime:0,duration:6000,pauseUntil:0};
    function maxScroll(){
        return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    }
    function sendScroll(){
        var max=maxScroll();
        var y=window.scrollY||window.pageYOffset||0;
        parent.postMessage({
            type:'component-preview-scroll',
            progress:max>0?y/max:0,
            scrollY:y,
            maxScroll:max,
            innerHeight:window.innerHeight,
            scrollHeight:document.documentElement.scrollHeight
        },'*');
    }
    function stopAuto(notify){
        if(!auto.running){return;}
        auto.running=false;
        if(auto.raf){window.cancelAnimationFrame(auto.raf);auto.raf=null;}
        if(notify){parent.postMessage({type:'component-preview-auto-stopped'},'*');}
    }
    function stepAuto(time){
        if(!auto.running){return;}
        var max=maxScroll();
        if(max<=0){stopAuto(true);return;}
        if(!auto.lastTime){auto.lastTime=time;}
        var delta=Math.min(100,time-auto.lastTime);
        auto.lastTime=time;
        if(time<auto.pauseUntil){
            auto.raf=window.requestAnimationFrame(stepAuto);
            return;
        }
        var y=window.scrollY||window.pageYOffset||0;
        var speed=max/auto.duration;
        var next=y+auto.direction*speed*delta;
        if(next>=max){
            next=max;
            auto.direction=-1;
            auto.pauseUntil=time+600;
        }else if(next<=0){
            next=0;
            auto.direction=1;
            auto.pauseUntil=time+600;
        }
        window.scrollTo(0,next);
        auto.raf=window.requestAnimationFrame(stepAuto);
    }
    function startAuto(duration){
        stopAuto(false);
        var max=maxScroll();
        auto.running=true;
        auto.direction=1;
        auto.duration=duration>0?duration:Math.max(3000,Math.min(15000,max*2));
        auto.lastTime=0;
        auto.pauseUntil=0;
        window.scrollTo(0,0);
        sendScroll();
        auto.raf=window.requestAnimationFrame(stepAuto);
    }
    var scheduled=false;
    window.addEventListener('scroll',function(){
        if(scheduled){return;}
        scheduled=true;
        window.requestAnimationFrame(function(){
            scheduled=false;
            sendScroll();
        });
    },{passive:true});
    window.addEventListener('message',function(event){
        var data=event.data||{};
        if(data.type==='component-preview-scroll-to'){
            stopAuto(false);
            var max=maxScroll();
            var top=0;
            if(data.position==='bottom'){
                top=max;
            }else if(typeof data.position==='number'){
                top=Math.max(0,Math.min(max,data.position*max));
            }
            window.scrollTo({top:top,behavior:data.smooth?'smooth':'auto'});
            window.setTimeout(sendScroll,data.smooth?700:80);
        }
        if(data.type==='component-preview-auto-scroll'){
            if(data.enabled){
                startAuto(data.duration);
            }else{
                stopAuto(false);
            }
        }
        if(data.type==='component-preview-refresh'){
            try{
                if(window.ScrollTrigger){window.ScrollTrigger.refresh();}
            }catch(error){}
            sendScroll();
        }
    });
    ['wheel','touchstart','keydown'].forEach(function(eventName){
        window.addEventListener(eventName,function(){
            if(auto.running){stopAuto(true);}
        },{passive:true});
    });
    window.addEventListener('resize',function(){
        window.setTimeout(function(){
            try{
                if(window.ScrollTrigger){window.ScrollTrigger.refresh();}
            }catch(error){}
            sendScroll();
        },250);
    });
    window.addEventListener('load',sendScroll);
    window.setTimeout(sendScroll,120);
    window.setTimeout(sendScroll,600);
})();
`;

const PreviewComponentModal = (props) => {
    const [componentData,setComponentData]=useState(null);
    const [isLoading,setIsLoading]=useState(false);
    const [msg,setMsg]=useState({});
    const [reloadKey,setReloadKey]=useState(0);
    const [device,setDevice]=useState('desktop');
    const [scrollProgress,setScrollProgress]=useState(0);
    const [scrollMax,setScrollMax]=useState(0);
    const [autoScroll,setAutoScroll]=useState(false);
    const [animationMode,setAnimationMode]=useState(false);

    const iframeRef=useRef(null);

    const componentId=props.component?.id;
    const activeDevice=DEVICE_PRESETS.find((preset)=>preset.id===device)||DEVICE_PRESETS[2];

    const postToPreview=useCallback((message)=>{
        const previewWindow=iframeRef.current?.contentWindow;
        if(previewWindow){
            previewWindow.postMessage(message,'*');
        }
    },[]);

    useEffect(()=>{
        if(props.show){
            setDevice('desktop');
            setScrollProgress(0);
            setScrollMax(0);
            setAnimationMode(false);
        }else{
            setAutoScroll(false);
        }
    },[props.show]);

    useEffect(()=>{
        const handleMessage=(event)=>{
            if(!iframeRef.current||event.source!==iframeRef.current.contentWindow){
                return;
            }
            const data=event.data;
            if(data&&data.type==='component-preview-scroll'){
                const progress=typeof data.progress==='number'?data.progress:0;
                setScrollProgress(Math.min(1,Math.max(0,progress)));
                setScrollMax(typeof data.maxScroll==='number'?data.maxScroll:0);
            }
            if(data&&data.type==='component-preview-auto-stopped'){
                setAutoScroll(false);
            }
        };
        window.addEventListener('message',handleMessage);
        return ()=>window.removeEventListener('message',handleMessage);
    },[]);

    useEffect(()=>{
        if(!props.show){
            // Bersihkan preview lama supaya saat dibuka lagi tidak menampilkan data basi.
            setComponentData(null);
            setMsg({});
            setIsLoading(false);
            return;
        }
        setReloadKey(0);

        // Data langsung (dipakai editor untuk preview perubahan yang belum disimpan).
        if(props.data){
            setComponentData(props.data);
            setMsg({});
            setIsLoading(false);
            return;
        }

        if(!componentId){
            return;
        }

        let cancelled=false;
        const loadData=async()=>{
            setIsLoading(true);
            setMsg({});
            try{
                const response=await axios.get(`components/${componentId}`);
                if(!cancelled){
                    setComponentData(response.data.data||{});
                }
            }catch(error){
                if(!cancelled){
                    setMsg(supportError.getData('component',error));
                }
            }finally{
                if(!cancelled){
                    setIsLoading(false);
                }
            }
        };
        loadData();

        return ()=>{
            cancelled=true;
        };
    },[props.show,props.data,componentId]);

    const srcDoc=useMemo(()=>{
        if(!componentData){
            return '';
        }
        const css=componentData.style||'';
        const html=componentData.html||'';
        // Cegah script component menutup tag <script> pembungkus.
        const js=(componentData.script||'').replace(/<\/script/gi,'<\\/script');

        // Mode animasi: beri ruang 1 layar di atas & bawah component supaya
        // animasi ScrollTrigger bisa terlihat saat masuk dan keluar viewport.
        const spacerTop=animationMode?'<div data-preview-spacer="top" style="height:100vh;min-height:100vh"></div>':'';
        const spacerBottom=animationMode?'<div data-preview-spacer="bottom" style="height:100vh;min-height:100vh"></div>':'';

        return `<!doctype html>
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
${css}
</style>
</head>
<body>
${spacerTop}
${html}
${spacerBottom}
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
${js}
</script>
<script>${SCROLL_BRIDGE}</script>
</body>
</html>`;
    },[componentData,animationMode]);

    useEffect(()=>{
        if(!srcDoc){
            return;
        }
        // Kirim status auto-scroll ke iframe. Bridge akan menganimasikan scroll
        // pelan dari atas ke bawah lalu kembali, supaya animasi in/out terlihat.
        postToPreview({type:'component-preview-auto-scroll',enabled:autoScroll,duration:0});
    },[autoScroll,srcDoc,postToPreview]);

    const stopAutoScroll=()=>{
        if(autoScroll){
            setAutoScroll(false);
            postToPreview({type:'component-preview-auto-scroll',enabled:false});
        }
    };

    const handleToggleAnimation=()=>{
        const next=!animationMode;
        stopAutoScroll();
        setScrollProgress(0);
        setAnimationMode(next);
        // Saat mode animasi diaktifkan, langsung putar scroll otomatis
        // supaya animasi masuk/keluar langsung terlihat.
        setAutoScroll(next);
    };

    const handleOpenNewTab=()=>{
        if(!srcDoc){
            return;
        }
        const blob=new Blob([srcDoc],{type:'text/html'});
        const url=URL.createObjectURL(blob);
        window.open(url,'_blank','noopener,noreferrer');
        setTimeout(()=>URL.revokeObjectURL(url),60000);
    };

    const handleClose=()=>{
        props.setShow(false);
    };

    return (
        <>
            {props.show&&(
                <div className="d-flex justify-content-center align-items-start" style={{position:'fixed',zIndex:'9999',top:'56px',left:'0',width:'100%',maxWidth:'100%',height:'100%',backgroundColor:'rgba(33,37,41,0.5)',overflowY:'auto'}}>
                    <div className="modal-dialog" style={{minWidth:'80%',maxWidth:'1200px'}}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">
                                    Preview: {componentData?.name||props.component?.name||'Component'}
                                </h5>
                                <button type="button" className="btn-close" onClick={handleClose} aria-label="Close"></button>
                            </div>
                            <div className="modal-body p-0">
                                <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom bg-light">
                                    <div className="btn-group btn-group-sm" role="group" aria-label="Ukuran tampilan preview">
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
                                    <div className="d-flex align-items-center">
                                        <button
                                            type="button"
                                            className={animationMode?'btn btn-sm btn-warning me-2':'btn btn-sm btn-outline-warning me-2'}
                                            onClick={handleToggleAnimation}
                                            title="Tambah ruang 1 layar di atas dan bawah untuk menguji animasi masuk/keluar"
                                            aria-pressed={animationMode}
                                        >
                                            <Zap size={16}/> <span className="d-none d-md-inline">Animasi</span>
                                        </button>
                                        <span className="text-muted small">
                                            {activeDevice.width?`${activeDevice.width}px`:'100%'}
                                        </span>
                                    </div>
                                </div>
                                {srcDoc&&!msg.status&&(
                                    <div className="d-flex align-items-center flex-wrap px-3 py-2 border-bottom bg-white">
                                        <span className="text-muted small me-2">Scroll</span>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary me-2"
                                            onClick={()=>{
                                                stopAutoScroll();
                                                postToPreview({type:'component-preview-scroll-to',position:'top',smooth:true});
                                            }}
                                            title="Scroll ke atas"
                                            disabled={scrollMax<=0}
                                        >
                                            <ArrowUp size={16}/>
                                        </button>
                                        <input
                                            type="range"
                                            className="form-range me-2"
                                            min="0"
                                            max="100"
                                            step="1"
                                            value={Math.round(scrollProgress*100)}
                                            onChange={(e)=>{
                                                stopAutoScroll();
                                                postToPreview({type:'component-preview-scroll-to',position:Number(e.target.value)/100});
                                            }}
                                            aria-label="Posisi scroll preview"
                                            style={{maxWidth:'240px'}}
                                            disabled={scrollMax<=0}
                                        />
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-outline-secondary me-2"
                                            onClick={()=>{
                                                stopAutoScroll();
                                                postToPreview({type:'component-preview-scroll-to',position:'bottom',smooth:true});
                                            }}
                                            title="Scroll ke bawah"
                                            disabled={scrollMax<=0}
                                        >
                                            <ArrowDown size={16}/>
                                        </button>
                                        <button
                                            type="button"
                                            className={autoScroll?'btn btn-sm btn-primary':'btn btn-sm btn-outline-primary'}
                                            onClick={()=>setAutoScroll((value)=>!value)}
                                            title="Putar scroll otomatis dari atas ke bawah untuk cek animasi masuk/keluar"
                                            disabled={scrollMax<=0}
                                        >
                                            {autoScroll?<Pause size={16}/>:<Play size={16}/>} <span className="d-none d-md-inline">Auto</span>
                                        </button>
                                        {animationMode&&(
                                            <span className="badge bg-warning text-dark ms-2">Ruang animasi</span>
                                        )}
                                        <span className="text-muted small ms-auto">{Math.round(scrollProgress*100)}%</span>
                                    </div>
                                )}
                                <div style={{display:'flex',justifyContent:'center',backgroundColor:device==='desktop'?'#fff':'#e9ecef',padding:device==='desktop'?0:'16px',overflowX:'auto'}}>
                                    {msg.status?(
                                        <div className="p-3 w-100">
                                            <Alert status={msg.status} msg={msg.msg}/>
                                        </div>
                                    ):isLoading||!srcDoc?(
                                        <div className="p-4 w-100">
                                            <Skeleton height={420}/>
                                        </div>
                                    ):(
                                        // key berbasis srcDoc memaksa iframe baru setiap konten berubah,
                                        // sehingga preview selalu menampilkan versi terbaru tanpa perlu refresh manual.
                                        <iframe
                                            key={`component-preview-${reloadKey}-${srcDoc}`}
                                            ref={iframeRef}
                                            title={`Preview ${componentData?.name||props.component?.name||'component'}`}
                                            srcDoc={srcDoc}
                                            onLoad={()=>{
                                                postToPreview({type:'component-preview-refresh'});
                                                if(autoScroll){
                                                    postToPreview({type:'component-preview-auto-scroll',enabled:true,duration:0});
                                                }
                                            }}
                                            sandbox="allow-scripts allow-popups allow-forms allow-modals"
                                            style={{
                                                display:'block',
                                                width:activeDevice.width?`${activeDevice.width}px`:'100%',
                                                maxWidth:'100%',
                                                height:'70vh',
                                                border:device==='desktop'?0:'1px solid #dee2e6',
                                                borderRadius:device==='desktop'?0:'8px',
                                                backgroundColor:'#fff',
                                                boxShadow:device==='desktop'?'none':'0 2px 12px rgba(0,0,0,0.12)',
                                                transition:'width .2s ease'
                                            }}
                                        />
                                    )}
                                </div>
                            </div>
                            <div className="modal-footer justify-content-between">
                                <span className="text-muted small">
                                    Preview berjalan di iframe terisolasi.
                                </span>
                                <div>
                                    <button type="button" className="btn btn-outline-secondary me-2" onClick={()=>setReloadKey((value)=>value+1)} disabled={!srcDoc}>
                                        <RefreshCw size={16}/> Muat Ulang
                                    </button>
                                    <button type="button" className="btn btn-outline-primary me-2" onClick={handleOpenNewTab} disabled={!srcDoc}>
                                        <ExternalLink size={16}/> Tab Baru
                                    </button>
                                    <button type="button" className="btn btn-secondary" onClick={handleClose}>Tutup</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default PreviewComponentModal;
