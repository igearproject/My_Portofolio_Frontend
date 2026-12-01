import Link from "next/link";
import axios from "axios";
import { useState } from "react";
import Alert from "../components/Alert";
import AuthLayout from "../components/AuthLayout";
import AuthInput from "../components/AuthInput";
import styles from "../styles/Auth.module.css";

const Register = () => {
    const [name,setName]=useState('');
    const [email,setEmail]=useState('');
    const [password,setPassword]=useState('');
    const [confirmPassword,setConfirmPassword]=useState('');
    
    const [loading,setLoading]=useState(false);
    const [dataMsg,setDataMsg]=useState([]);

    const handleSubmit=async(e)=>{
        e.preventDefault();

        if(password!==confirmPassword){
            setDataMsg({
                status:'error',
                msg:'Password dan konfirmasi password tidak sama.'
            });
            return;
        }

        setLoading(true);
        try {
            await axios.post('auth/register',{
                name:name,
                email:email,
                password:password,
                confirm_password:confirmPassword
            })
            .then((response)=>{
                e.target.reset();

                setDataMsg({
                    status:'success',
                    msg:response.data.message
                });
                setLoading(false);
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
            pageTitle="Register - GedeArya"
            title="Mulai perjalananmu di sini."
            heading="Buat akun baru"
            subheading="Isi data di bawah ini, hanya butuh kurang dari satu menit."
            footer={(
                <>
                    Sudah punya akun? <Link href="/login">Login</Link>
                </>
            )}
        >
            <div className={styles.alerts}>
                <Alert status={dataMsg.status} msg={dataMsg.msg}/>
            </div>
            <form onSubmit={(e)=>handleSubmit(e)} noValidate>
                <AuthInput
                    icon="user"
                    type="text"
                    name="name"
                    autoComplete="name"
                    onChange={(e)=>setName(e.target.value)}
                    required
                    placeholder="Nama lengkap"
                />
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
                    autoComplete="new-password"
                    onChange={(e)=>setPassword(e.target.value)}
                    required
                    minLength="6"
                    placeholder="Password (min. 6 karakter)"
                />
                <AuthInput
                    icon="lock"
                    type="password"
                    name="confirm_password"
                    autoComplete="new-password"
                    onChange={(e)=>setConfirmPassword(e.target.value)}
                    required
                    minLength="6"
                    placeholder="Konfirmasi password"
                />
                <p className={styles.hint}>
                    Dengan mendaftar, kamu menyetujui kebijakan layanan kami.
                </p>
                <button type="submit" className={styles.submit} disabled={loading}>
                    {loading && <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>}
                    {loading ? 'Memproses...' : 'Register'}
                </button>
            </form>
        </AuthLayout>
    )
}

export default Register;
