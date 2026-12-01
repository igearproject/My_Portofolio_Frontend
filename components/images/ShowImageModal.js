import { useEffect, useState } from "react";
import Alert from "../Alert";
import fileUploadService from "../../services/fileUploadService";
import Image from "next/image";
import { Trash, Copy, Save } from "react-feather";
import ToastAlert from "../ToastAlert";

const ShowImageModal = (props) => {
    const [isLoading,setIsLoading]=useState(false);
    const [isSaving,setIsSaving]=useState(false);
    const [msg,setMsg]=useState([]);
    const [toastMsg,setToastMsg]=useState([]);
    const [alt,setAlt]=useState('');

    // Sinkronkan input alt text setiap kali modal dibuka / gambar berganti.
    // Sengaja bergantung pada id (bukan objek showData) supaya pesan sukses
    // tidak langsung terhapus setelah setShowData() memicu render baru.
    useEffect(()=>{
        if(props.show){
            setAlt(props.showData?.alt_text||'');
            setMsg([]);
            setToastMsg([]);
        }
    },[props.show,props.showData?.id]);

    const updateImage=async(event)=>{
        event.preventDefault();
        setIsSaving(true);
        setMsg([]);
        try{
            const response=await fileUploadService.update(props.showData.id,alt,props.token);
            props.setShowData({...props.showData,alt_text:alt});
            setMsg({
                status:'success',
                msg:response.data.message||'Alt text berhasil diperbarui'
            });
            if(props.getData){
                props.getData();
            }
        }catch(error){
            setMsg({
                status:'error',
                msg:error.response?.data?.message||'Update gambar gagal'
            });
        }finally{
            setIsSaving(false);
        }
    }

    const deleteImage=async(event)=>{
        event.preventDefault();
        setIsLoading(true);
        setMsg([]);
        fileUploadService.delete(props.showData.id,props.token)
        .then((response) => {
            props.setMsg({
                status:'success',
                msg:response.data.message
            });
            setIsLoading(false);
            props.getData();
            props.setShowData([]);
            props.setShow(false);

        })
        .catch((error) => {
            console.log(error.message);
            setMsg({
                status:'error',
                msg:'Delete gambar gagal'
            });
            setIsLoading(false);
        });
        
    }  

    const CopyToClipboard=async(text)=>{
        if ('clipboard' in navigator) {
            setToastMsg({
                status:'success',
                msg:'Link berhasil di copi'
            });
            return await navigator.clipboard.writeText(text);
        } else {
            return document.execCommand('copy', true, text);
        }
    }
    
    
  return (
    <>
        {props.show&&(
        <form onSubmit={updateImage}>
                <div id="publishModal" className="d-flex justify-content-center align-items-start" style={{position:'fixed',zIndex:'9999',top:'56px',left:'0',width:'100%',maxWidth:'100%',height:'100%',overflowY:'auto',backgroundColor:'rgba(33,37,41,0.5)'}}>
                    <div className="modal-dialog flex-sm-fill" style={{minWidth:'50%'}}>
                        <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="staticBackdropLabel">Lihat Detail Gambar</h5>
                            <button type="button" className="btn-close" onClick={()=>props.setShow(false)} aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            {msg&&(
                                <Alert status={msg.status} msg={msg.msg}/>
                            )}
                            {toastMsg&&(
                                <ToastAlert status={toastMsg.status} msg={toastMsg.msg} setMsg={setToastMsg} autoClose={true}/>
                            )}
                            {/* Kotak preview berukuran tetap + object-fit contain:
                                gambar besar tidak lagi meluber menutupi input/tombol
                                di bawahnya. */}
                            <div
                                className="mb-3 img-thumbnail"
                                style={{
                                    position:'relative',
                                    width:'100%',
                                    height:'min(40vh, 320px)',
                                    overflow:'hidden'
                                }}
                            >
                                <Image
                                    fill
                                    sizes="(max-width: 767px) 100vw, 60vw"
                                    quality={90}
                                    style={{objectFit:'contain'}}
                                    src={process.env.NEXT_PUBLIC_SERVER_IMAGE_URL+props.showData.name_file}
                                    alt={props.showData.alt_text||props.showData.name_file}
                                />
                            </div>
                            <div className="form-floating mb-3">
                                <input 
                                    className="form-control" 
                                    type="text" 
                                    maxLength="255"
                                    id="alt"
                                    value={alt}
                                    onChange={(e)=>setAlt(e.target.value)}
                                    placeholder="Tulis text alternatif untuk gambar ini"
                                />
                                <label className="form-check-label" htmlFor="alt" >Alt Text</label>
                            </div>
                            <div className="input-group mb-3">
                                <button className="btn btn-primary" onClick={()=>CopyToClipboard(process.env.NEXT_PUBLIC_SERVER_IMAGE_URL+props.showData.name_file)} type="button" id="button-addon1"><Copy/></button>
                                <input 
                                    type="text" 
                                    value={process.env.NEXT_PUBLIC_SERVER_IMAGE_URL+props.showData.name_file} 
                                    disabled
                                    className="form-control" 
                                    placeholder="" 
                                    aria-label="Link image from server" 
                                    aria-describedby="button-addon1"
                                />
                            </div>                             
                            
                        </div>
                        <div className="modal-footer justify-content-between">
                            <button type="submit" className="btn btn-primary" disabled={isSaving || isLoading}>
                                {isSaving?(
                                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                ):(
                                    <Save size={16} className="me-2"/>
                                )}
                                Simpan
                            </button>
                            <button type="button" className="btn btn-danger" onClick={deleteImage} disabled={isLoading || isSaving} aria-label="Hapus gambar">
                                {isLoading && <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>} <Trash/>
                            </button>
                        </div>
                        </div>
                    </div>
                </div>
                
        </form>
        )}
    </>
  )
}

export default ShowImageModal