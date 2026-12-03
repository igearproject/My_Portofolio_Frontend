import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import { useState,useEffect } from "react";
import axios from "axios";
import { useRouter } from 'next/router';
import CryptoJS from "crypto-js";

import supportError from "../services/supportError";
import styles from "../styles/Dashboard.module.css";

const MainLayout = (props) => {
	const [user,setUser]=useState([]);
	const [isAuth,setIsAuth]=useState(false);
	const [tokenApp,setTokenApp]=useState('');
	const router = useRouter();
	const key=process.env.NEXT_PUBLIC_FRONTEND_SECRET_KEY;
	const baseUrl=process.env.NEXT_PUBLIC_SERVER_URL_API;

	useEffect(()=>{
		getUser()
	},[]);

	const clearSession=()=>{
		localStorage.removeItem('token');
		delete axios.defaults.headers.common['Authorization'];
		setUser([]);
		setIsAuth(false);
		setTokenApp('');
	}

	const redirectToLogin=()=>{
		clearSession();
		router.push('/login');
	}

	const getUser=()=>{
		try{
			const encryptToken=localStorage.getItem('token');
			if(!encryptToken){
				redirectToLogin();
				return;
			}
			const realToken=CryptoJS.AES.decrypt(encryptToken,key).toString(CryptoJS.enc.Utf8);
			if(!realToken){
				redirectToLogin();
				return;
			}
			const bearer=`Bearer ${realToken}`
			axios.defaults.headers.common['Authorization'] =bearer;
			axios.get(`${baseUrl}auth/me`,{
				headers:{
					Authorization:bearer
				}
				
			})
			.then((response)=>{
				setUser(response.data);
				setIsAuth(true);
				if(props.setToken){
					props.setToken(bearer);
				}
				setTokenApp(bearer);	
			}).catch(err=>{
				if(err.response&&(err.response.status===401||err.response.status===403)){
					// The Sanctum token expired or was revoked.
					redirectToLogin();
					return;
				}
                console.log(supportError.getData('component',err));
            });
			
		}catch(error){
			console.log('Auth error : ',error.message);
			redirectToLogin();
		}
	}

	return (
		<div className={styles.dashboard}>
			<Navbar user={user} isAuth={isAuth} token={tokenApp} />
			<div className={styles.body}>
				<Sidebar/>
				<main className={styles.content}>
					{props.children}
				</main>
			</div>
		</div>
	);
}

export default MainLayout;
