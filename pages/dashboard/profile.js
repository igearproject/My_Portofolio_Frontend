import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";
import dayjs from "dayjs";
import id from "dayjs/locale/id";

import MainLayout from "../../layout/MainLayout";
import Alert from "../../components/Alert";

import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

dayjs.locale(id);

const Profile = () => {
    const router = useRouter();

    const [token,setToken]=useState(null);
    const [user,setUser]=useState(null);
    const [isLoading,setIsLoading]=useState(true);
    const [loadMsg,setLoadMsg]=useState({});

    const [name,setName]=useState("");
    const [email,setEmail]=useState("");
    const [profileMsg,setProfileMsg]=useState({});
    const [isSavingProfile,setIsSavingProfile]=useState(false);

    const [currentPassword,setCurrentPassword]=useState("");
    const [newPassword,setNewPassword]=useState("");
    const [confirmPassword,setConfirmPassword]=useState("");
    const [passwordMsg,setPasswordMsg]=useState({});
    const [isSavingPassword,setIsSavingPassword]=useState(false);

    const getErrorMessage=(error,fallback)=>{
        if(error.response?.data?.message){
            return error.response.data.message;
        }
        return error.message||fallback;
    };

    const getProfile=useCallback(async(showLoading=true)=>{
        if(showLoading){
            setIsLoading(true);
            setLoadMsg({});
        }
        try{
            const response=await axios.get("auth/me");
            setUser(response.data);
            setName(response.data.name||"");
            setEmail(response.data.email||"");
        }catch(error){
            setLoadMsg({
                status:"error",
                msg:getErrorMessage(error,"Gagal memuat profile")
            });
        }finally{
            setIsLoading(false);
        }
    },[]);

    useEffect(()=>{
        if(token){
            getProfile(false);
        }
    },[token,getProfile]);

    useEffect(()=>{
        if(!isLoading&&router.asPath.includes("#change-password")){
            const el=document.getElementById("change-password");
            if(el){
                el.scrollIntoView({behavior:"smooth",block:"start"});
            }
        }
    },[isLoading,router.asPath]);

    const handleProfileSubmit=async(e)=>{
        e.preventDefault();
        setIsSavingProfile(true);
        setProfileMsg({});
        try{
            const response=await axios.put("auth/profile",{
                name:name,
                email:email
            });
            setUser(response.data.data);
            setName(response.data.data.name);
            setEmail(response.data.data.email);
            setProfileMsg({
                status:"success",
                msg:response.data.message
            });
        }catch(error){
            setProfileMsg({
                status:"error",
                msg:getErrorMessage(error,"Gagal menyimpan profile")
            });
        }finally{
            setIsSavingProfile(false);
        }
    };

    const handlePasswordSubmit=async(e)=>{
        e.preventDefault();
        setPasswordMsg({});

        if(newPassword!==confirmPassword){
            setPasswordMsg({
                status:"error",
                msg:"Password dan konfirmasi password tidak sama."
            });
            return;
        }

        if(newPassword===currentPassword){
            setPasswordMsg({
                status:"error",
                msg:"Password baru harus berbeda dari password saat ini."
            });
            return;
        }

        setIsSavingPassword(true);
        try{
            const response=await axios.put("auth/password",{
                current_password:currentPassword,
                password:newPassword,
                confirm_password:confirmPassword
            });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            setPasswordMsg({
                status:"success",
                msg:response.data.message
            });
        }catch(error){
            setPasswordMsg({
                status:"error",
                msg:getErrorMessage(error,"Gagal mengubah password")
            });
        }finally{
            setIsSavingPassword(false);
        }
    };

    const initials=user?.name
        ? user.name.split(" ").filter(Boolean).slice(0,2).map((part)=>part[0]).join("").toUpperCase()
        : "?";

    return (
        <MainLayout setToken={setToken}>
            <div className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                <div>
                    <h1 className="display-3">Profile</h1>
                    <p className="text-muted mb-0">Kelola informasi akun dan keamanan password kamu.</p>
                </div>
            </div>

            <Alert status={loadMsg.status} msg={loadMsg.msg}/>

            {isLoading?(
                <div className="row g-4">
                    <div className="col-lg-7">
                        <div className="card">
                            <div className="card-body p-4">
                                <Skeleton height={56} width={56}/>
                                <div className="mt-3"><Skeleton count={2}/></div>
                                <div className="mt-4"><Skeleton count={4}/></div>
                            </div>
                        </div>
                    </div>
                    <div className="col-lg-5">
                        <div className="card">
                            <div className="card-body p-4">
                                <Skeleton count={6}/>
                            </div>
                        </div>
                    </div>
                </div>
            ):!user?(
                <div className="card">
                    <div className="card-body p-4 text-center">
                        <p className="text-muted mb-3">Profile belum bisa dimuat.</p>
                        <button type="button" className="btn btn-primary" onClick={()=>getProfile()}>
                            Coba lagi
                        </button>
                    </div>
                </div>
            ):(
                <div className="row g-4">
                    <div className="col-lg-7">
                        <div className="card h-100">
                            <div className="card-body p-4">
                                <div className="d-flex align-items-center gap-3 mb-4">
                                    <div
                                        style={{
                                            width:"56px",
                                            height:"56px",
                                            border:"1px solid #111",
                                            display:"inline-flex",
                                            alignItems:"center",
                                            justifyContent:"center",
                                            fontWeight:700,
                                            fontSize:"1.1rem",
                                            flex:"0 0 56px"
                                        }}
                                    >
                                        {initials}
                                    </div>
                                    <div style={{minWidth:0}}>
                                        <h2 className="h4 mb-1 text-break">{user.name}</h2>
                                        <p className="text-muted mb-0 text-break">{user.email}</p>
                                    </div>
                                </div>

                                <div className="border-top pt-3 mb-4">
                                    <div className="d-flex justify-content-between gap-3 small text-muted">
                                        <span>Bergabung</span>
                                        <span>{user.created_at?dayjs(user.created_at).format("DD MMMM YYYY"):"-"}</span>
                                    </div>
                                </div>

                                <Alert status={profileMsg.status} msg={profileMsg.msg}/>

                                <form onSubmit={handleProfileSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="profileName" className="form-label">Nama</label>
                                        <input
                                            id="profileName"
                                            type="text"
                                            className="form-control"
                                            value={name}
                                            onChange={(e)=>setName(e.target.value)}
                                            autoComplete="name"
                                            maxLength="255"
                                            required
                                        />
                                    </div>
                                    <div className="mb-4">
                                        <label htmlFor="profileEmail" className="form-label">Email</label>
                                        <input
                                            id="profileEmail"
                                            type="email"
                                            className="form-control"
                                            value={email}
                                            onChange={(e)=>setEmail(e.target.value)}
                                            autoComplete="email"
                                            maxLength="255"
                                            required
                                        />
                                        <div className="form-text">Email ini digunakan untuk login.</div>
                                    </div>
                                    <button type="submit" className="btn btn-primary" disabled={isSavingProfile}>
                                        {isSavingProfile&&<span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>}
                                        {isSavingProfile?"Menyimpan...":"Simpan Profile"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    <div className="col-lg-5">
                        <div className="card h-100" id="change-password" style={{scrollMarginTop:"76px"}}>
                            <div className="card-body p-4">
                                <h2 className="h4 mb-1">Ubah Password</h2>
                                <p className="text-muted small mb-4">
                                    Gunakan password yang kuat. Sesi di perangkat lain akan logout otomatis.
                                </p>

                                <Alert status={passwordMsg.status} msg={passwordMsg.msg}/>

                                <form onSubmit={handlePasswordSubmit}>
                                    <div className="mb-3">
                                        <label htmlFor="currentPassword" className="form-label">Password saat ini</label>
                                        <input
                                            id="currentPassword"
                                            type="password"
                                            className="form-control"
                                            value={currentPassword}
                                            onChange={(e)=>setCurrentPassword(e.target.value)}
                                            autoComplete="current-password"
                                            maxLength="100"
                                            required
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label htmlFor="newPassword" className="form-label">Password baru</label>
                                        <input
                                            id="newPassword"
                                            type="password"
                                            className="form-control"
                                            value={newPassword}
                                            onChange={(e)=>setNewPassword(e.target.value)}
                                            autoComplete="new-password"
                                            minLength="6"
                                            maxLength="100"
                                            required
                                        />
                                        <div className="form-text">Minimal 6 karakter.</div>
                                    </div>
                                    <div className="mb-4">
                                        <label htmlFor="confirmPassword" className="form-label">Konfirmasi password baru</label>
                                        <input
                                            id="confirmPassword"
                                            type="password"
                                            className="form-control"
                                            value={confirmPassword}
                                            onChange={(e)=>setConfirmPassword(e.target.value)}
                                            autoComplete="new-password"
                                            minLength="6"
                                            maxLength="100"
                                            required
                                        />
                                    </div>
                                    <button type="submit" className="btn btn-primary" disabled={isSavingPassword}>
                                        {isSavingPassword&&<span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>}
                                        {isSavingPassword?"Menyimpan...":"Ubah Password"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </MainLayout>
    );
};

export default Profile;
