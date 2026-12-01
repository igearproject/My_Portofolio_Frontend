import Link from "next/link";
import { useRouter } from 'next/router';
import axios from "axios";
import { useState } from "react";
import Alert from "../components/Alert";
import AuthLayout from "../components/AuthLayout";
import AuthInput from "../components/AuthInput";
import CryptoJS from "crypto-js";
import styles from "../styles/Auth.module.css";

const Login = () => {
    const [email,setEmail]=useState('');
    const [password,setPassword]=useState('');
    
    const [loading,setLoading]=useState(false);
    const [dataMsg,setDataMsg]=useState([]);
 
    
    const key=process.env.NEXT_PUBLIC_FRONTEND_SECRET_KEY;
 
    const router = useRouter();

    const handleSubmit=async(e)=>{
        e.preventDefault();
        setLoading(true);
        try {
            await axios.post('auth/login',{
                email:email,
                password:password
            })
            .then((response)=>{
                e.target.reset();
                const encrptToken=CryptoJS.AES.encrypt(response.data.token, key);
                localStorage.setItem('token',encrptToken);
                setDataMsg({
                    status:'success',
                    msg:response.data.message
                });
                setLoading(false);
                router.push('/dashboard/home');
            });

        }catch(error){
            
            if(error.response){
                setDataMsg({
                    status:'error',
                    msg:error.response.data.message
                });
            }else{
                setDataMsg({
                    status:'error',
                    msg:error.message
                });
            }
            setLoading(false);            
        }

    }
    return (
        <AuthLayout
            pageTitle="Login - GedeArya"
            title="Selamat datang kembali."
            heading="Masuk ke akun"
            subheading="Gunakan email dan password kamu untuk melanjutkan."
            footer={(
                <>
                    Belum punya akun? <Link href="/register">Buat akun baru</Link>
                </>
            )}
        >
            <div className={styles.alerts}>
                <Alert status={dataMsg.status} msg={dataMsg.msg}/>
            </div>
            <form onSubmit={(e)=>handleSubmit(e)} noValidate>
                <AuthInput
                    icon="mail"
                    type="email"
                    name="email"
                    autoComplete="email"
                    onChange={(e)=>setEmail(e.target.value)}
                    required
                    placeholder="nama@email.com"
                />
                <AuthInput
                    icon="lock"
                    type="password"
                    name="password"
                    autoComplete="current-password"
                    onChange={(e)=>setPassword(e.target.value)}
                    required
                    minLength="6"
                    placeholder="Password"
                />
                <button type="submit" className={styles.submit} disabled={loading}>
                    {loading && <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>}
                    {loading ? 'Memproses...' : 'Login'}
                </button>
            </form>
        </AuthLayout>
    )
}

export default Login;
