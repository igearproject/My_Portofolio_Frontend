import { useEffect, useState } from "react";
import Alert from "../../Alert";
import axios from "axios";

const AddComponentModal = (props) => {
    const [name,setName]=useState('');
    const [html,setHtml]=useState('<p>Hello World</p>');
    const [script,setScript]=useState('');
    const [style,setStyle]=useState('');
    const [data,setData]=useState('');
    const [sampleImage,setSampleImage]=useState('');

    const [isLoading,setIsLoading]=useState(false);
    const [msg,setMsg]=useState({});

    useEffect(()=>{
        if(props.show){
            setMsg({});
        }
    },[props.show]);

    useEffect(()=>{
        if(!msg.status){
            return;
        }
        const timer=setTimeout(()=>{
            setMsg({});
        },10000);
        return ()=>clearTimeout(timer);
    },[msg]);

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setIsLoading(true);
        try{
            // Kalau pageId dikirim, component langsung ditambahkan ke page tersebut.
            // Tanpa pageId, component dibuat sebagai component global (dipakai di halaman Components).
            const url=props.pageId?`components?page=${props.pageId}`:'components';
            await axios.post(url,{
                name,
                html,
                script,
                style,
                data,
                sample_image:sampleImage
            }).then((response)=>{
                e.target.reset();
                setName('');
                props.getData();
                props.setMsg({
                    status:'success',
                    msg:response.data.message
                });
                props.setShow(false);
                setIsLoading(false);
                if(props.onCreated){
                    props.onCreated(response.data.data||response.data);
                }

            })
        }catch(error){
            setIsLoading(false);
            if(error.response){
                setMsg({
                    status:'error',
                    msg:error.response.data.message
                });
            }else{
                setMsg({
                    status:'error',
                    msg:error.message
                });
            }
        }

    }
  return (
    <>
        {props.show&&(
        <form onSubmit={(e)=>handleSubmit(e)}>
                <div id="publishModal" className="d-flex justify-content-center align-items-start" style={{position:'fixed',zIndex:'9999',top:'56px',left:'0',width:'100%',maxWidth:'100%',height:'100%',backgroundColor:'rgba(33,37,41,0.5)'}}>
                    <div className="modal-dialog flex-sm-fill" style={{minWidth:'50%'}}>
                        <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title" id="staticBackdropLabel">Buat Component Baru</h5>
                            <button type="button" className="btn-close" onClick={()=>props.setShow(false)} aria-label="Close"></button>
                        </div>
                        <div className="modal-body">
                            <Alert status={msg.status} msg={msg.msg}/>
                            
                                <div className="form-floating mb-3">
                                    <input 
                                        className="form-control" 
                                        type="text" 
                                        maxLength="255"
                                        id="name"
                                        value={name}
                                        onChange={(e)=>setName(e.target.value)}
                                        placeholder="Tulis nama komponen disini"
                                        required
                                        autoFocus
                                    />
                                    <label className="form-check-label" htmlFor="name" >Nama component</label>
                                </div>
                                <p className="text-muted mb-0 small">
                                    Setelah dibuat, Anda akan diarahkan ke editor untuk mengisi HTML, JS, dan CSS component.
                                </p>
                                
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-secondary" onClick={()=>props.setShow(false)}>Batal</button>
                            <button type="submit" className="btn btn-primary" disabled={isLoading}>
                                {isLoading && <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>} Buat Component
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

export default AddComponentModal;
