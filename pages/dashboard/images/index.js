import { useState,useEffect} from "react";
import MainLayout from "../../../layout/MainLayout";
import {Trash, UploadCloud} from "react-feather";
import { Tooltip } from 'react-tooltip';
import axios from "axios";

import dayjs from "dayjs";
import id from "dayjs/locale/id";
import relativeTime from 'dayjs/plugin/relativeTime';

import Alert from "../../../components/Alert";
// import DeleteMessageModal from "../../../components/files/DeleteMessageModal";

import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';
import AddImageModal from "../../../components/images/AddImageModal";
import ShowImageModal from "../../../components/images/ShowImageModal";

import fileUploadService from "../../../services/fileUploadService";
import Image from "next/image";

import supportError from "../../../services/supportError";

const Images=()=>{
    const [msg,setMsg]=useState('');
    const [token,setToken]=useState(null);
    const [isLoading,setIsLoading]=useState(true);

    const [files,setFiles]=useState([]);
    // const [emails,setEmails]=useState('');

    dayjs.locale(id);
    dayjs.extend(relativeTime)

    const [openShowModal,setOpenShowModal]=useState(false);
    const [showData,setShowData]=useState([]);
    const handleOpenShowModal=async(data)=>{
        setOpenShowModal(true);
        setShowData(data);
    }

    const [openAddModal,setOpenAddModal]=useState(false);
    const handleOpenAddModal=async()=>{
        setOpenAddModal(true);
    }

    const getData=()=>{
        setIsLoading(true);
        try{
            fileUploadService.get(token)
            .then((response)=>{
                const data=response.data.data.data;
                // console.log(data);
                setFiles(data);
            }).catch(err=>{
                setMsg(supportError.getData('image',err));
            });
            setIsLoading(false);
            
        }catch(error){
            
            setMsg({
                status:'error',
                msg:error.message
            });
            setIsLoading(false);
        }
    };

    useEffect(()=>{
        if(token){
            getData();
        }
    },[token]);

    // const myImageLoader = ({ src, quality }) => {
    //     return src+`?w=1080&q=${quality || 75}`
    // }

    
    return (
        <MainLayout setToken={setToken}>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="display-3 ">Images</h1>
                <div>
                    <button onClick={handleOpenAddModal} className="btn btn-primary shadow" data-tooltip-content="Upload File Baru" data-tooltip-id="addpage"><UploadCloud /></button>
                </div>
            </div>
            <Alert status={msg.status} msg={msg.msg}/>
            <Tooltip id="addpage" place="left" variant="info" style={{backgroundColor:'#0d6efd', color:'white'}} />
            <div className="row">
                {isLoading?(
                    <>
                        {[...Array(6)].map((x, i) => {
                            return (
                                <div key={i} className="col-md-4 mb-3"><Skeleton style={{minHeight:"250px"}}/></div>
                            )}
                        )}
                        
                    </>
                ):(
                    <>
                    {files.map((data,index)=>{
                        return(
                            <div className="col-md-4 mb-4" key={index} >
                                <button
                                    type="button"
                                    className="img-thumbnail d-block w-100"
                                    style={{cursor:'pointer'}}
                                    onClick={()=>handleOpenShowModal(data)}
                                    aria-label={`Lihat detail ${data.alt_text||data.name_file}`}
                                >
                                    {/* Kotak rasio tetap: gambar tidak lagi di-upscale dari
                                        ukuran intrinsik 250px, sehingga tidak buram dan
                                        tinggi thumbnail tetap seragam. */}
                                    <span
                                        style={{
                                            position:'relative',
                                            display:'block',
                                            width:'100%',
                                            aspectRatio:'4 / 3',
                                            overflow:'hidden'
                                        }}
                                    >
                                        <Image
                                            fill
                                            sizes="(max-width: 767px) 100vw, (max-width: 1199px) 50vw, 33vw"
                                            quality={90}
                                            style={{objectFit:'contain'}}
                                            src={process.env.NEXT_PUBLIC_SERVER_IMAGE_URL+data.name_file}
                                            alt={data.alt_text||data.name_file}
                                        />
                                    </span>
                                </button>
                            </div>
                        )})
                    }
                    
                    </>
                )}
            </div>
            <AddImageModal
                show={openAddModal} 
                setShow={setOpenAddModal} 
                getData={getData}
                setMsg={setMsg}
                token={token}
            />
            <ShowImageModal
                showData={showData}
                setShowData={setShowData}
                show={openShowModal} 
                setShow={setOpenShowModal} 
                getData={getData}
                setMsg={setMsg}
                token={token}
            />
        </MainLayout>
    );
}

export default Images;