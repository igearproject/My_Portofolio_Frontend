import { useCallback, useEffect, useState } from "react";
import MainLayout from "../../../layout/MainLayout";
import { Plus, Edit2, Trash, ZoomIn } from "react-feather";
import { Tooltip } from 'react-tooltip';
import { useRouter } from 'next/router';
import axios from "axios";
import dayjs from "dayjs";
import id from "dayjs/locale/id";
import relativeTime from 'dayjs/plugin/relativeTime';

import Alert from "../../../components/Alert";
import Link from "next/link";

import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

import AddComponentModal from "../../../components/pages/component/AddComponentModal";
import DeleteComponentModal from "../../../components/pages/component/DeleteComponentModal";
import PreviewComponentModal from "../../../components/component/PreviewComponentModal";

import supportError from "../../../services/supportError";

dayjs.locale(id);
dayjs.extend(relativeTime);

const Components = () => {
    const [token,setToken]=useState(null);
    const [components,setComponents]=useState([]);
    const [isLoading,setIsLoading]=useState(true);
    const [msg,setMsg]=useState({});

    const [showModalAdd,setShowModalAdd]=useState(false);
    const [showModalDelete,setShowModalDelete]=useState(false);
    const [showModalPreview,setShowModalPreview]=useState(false);
    const [dataDelete,setDataDelete]=useState({});
    const [dataPreview,setDataPreview]=useState(null);

    const router=useRouter();

    const getData=useCallback(async()=>{
        setIsLoading(true);
        try{
            const response=await axios.get('components');
            const payload=response.data?.data;
            let list=[];
            if(Array.isArray(payload)){
                list=payload;
            }else if(Array.isArray(payload?.data)){
                list=payload.data;
            }else if(Array.isArray(response.data)){
                list=response.data;
            }
            setComponents(list);
        }catch(error){
            setMsg(supportError.getData('component',error));
        }finally{
            setIsLoading(false);
        }
    },[]);

    useEffect(()=>{
        if(token){
            getData();
        }
    },[token,getData]);

    const handleOpenDelete=(component)=>{
        setDataDelete(component);
        setShowModalDelete(true);
    };

    const handleOpenPreview=(component)=>{
        setDataPreview(component);
        setShowModalPreview(true);
    };

    const handleCreated=(created)=>{
        const createdId=created?.id||created?.data?.id;
        if(createdId){
            router.push(`/dashboard/components/${createdId}`);
        }
    };

    return (
        <MainLayout setToken={setToken}>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="display-3 ">Components</h1>
                <div>
                    <button
                        type="button"
                        className="btn btn-primary shadow"
                        data-tooltip-content="Buat Component Baru"
                        data-tooltip-id="addcomponent"
                        onClick={()=>setShowModalAdd(true)}
                    >
                        <Plus />
                    </button>
                </div>
            </div>
            <Alert status={msg.status} msg={msg.msg}/>
            <div className="table-responsive bg-white p-3 rounded-3">
                <table className="table align-middle">
                    <thead>
                        <tr>
                            <th scope="col">Nama</th>
                            <th scope="col">Preview</th>
                            <th scope="col">Terakhir Diubah</th>
                            <th scope="col">Menu</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading?(
                            <>
                                {[...Array(3)].map((_,rowIndex)=>(
                                    <tr key={rowIndex}>
                                        <td><Skeleton/></td>
                                        <td><Skeleton/></td>
                                        <td><Skeleton/></td>
                                        <td><Skeleton/></td>
                                    </tr>
                                ))}
                            </>
                        ):components.length===0?(
                            <tr>
                                <td colSpan="4" className="text-center py-5">
                                    <p className="text-muted mb-3">Belum ada component.</p>
                                    <button type="button" className="btn btn-primary" onClick={()=>setShowModalAdd(true)}>
                                        <Plus size={16}/> Buat Component
                                    </button>
                                </td>
                            </tr>
                        ):(
                            components.map((component)=>(
                                <tr key={component.id}>
                                    <td>
                                        <div className="fw-semibold">{component.name}</div>
                                        <div className="text-muted small">ID: {component.id}</div>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className="btn btn-light btn-sm"
                                            onClick={()=>handleOpenPreview(component)}
                                            data-tooltip-content="Preview Component"
                                            data-tooltip-id="previewcomponent"
                                        >
                                            <ZoomIn/>
                                        </button>
                                    </td>
                                    <td>
                                        {component.updated_at||component.created_at
                                            ? dayjs(component.updated_at||component.created_at).fromNow()
                                            : '-'}
                                    </td>
                                    <td>
                                        <div className="d-flex justify-content-start">
                                            <Link
                                                href={`/dashboard/components/${component.id}`}
                                                className="btn btn-light btn-sm me-1"
                                                data-tooltip-content="Edit Component"
                                                data-tooltip-id="editcomponent"
                                            >
                                                <Edit2/>
                                            </Link>
                                            <button
                                                type="button"
                                                onClick={()=>handleOpenDelete(component)}
                                                className="btn btn-light btn-sm"
                                                data-tooltip-content="Hapus Component"
                                                data-tooltip-id="deletecomponent"
                                            >
                                                <Trash/>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <Tooltip id="addcomponent" place="left" variant="info" style={{backgroundColor:'#0d6efd', color:'white'}} />
            <Tooltip id="previewcomponent" place="bottom" variant="info" style={{backgroundColor:'#0d6efd', color:'white'}} className="tooltip-extra" />
            <Tooltip id="editcomponent" place="bottom" variant="success" style={{backgroundColor:'#198754', color:'white'}} className="tooltip-extra" />
            <Tooltip id="deletecomponent" place="bottom" variant="error" style={{backgroundColor:'#dc3545', color:'white'}} className="tooltip-extra" />

            <AddComponentModal
                show={showModalAdd}
                setShow={setShowModalAdd}
                getData={getData}
                setMsg={setMsg}
                onCreated={handleCreated}
            />
            <DeleteComponentModal
                data={dataDelete}
                setData={setDataDelete}
                show={showModalDelete}
                setShow={setShowModalDelete}
                getData={getData}
                setMsg={setMsg}
            />
            <PreviewComponentModal
                show={showModalPreview}
                setShow={setShowModalPreview}
                component={dataPreview}
            />
        </MainLayout>
    );
};

export default Components;
