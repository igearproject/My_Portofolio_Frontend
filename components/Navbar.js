import Link from "next/link";
import { User } from "react-feather";
import { useRouter } from 'next/router';
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import styles from "../styles/Dashboard.module.css";

const Navbar = (props) => {
    const router = useRouter();
    const [isUserMenuOpen,setIsUserMenuOpen]=useState(false);
    const userMenuRef=useRef(null);

    // Close the user menu when clicking outside or pressing Escape.
    useEffect(()=>{
        if(!isUserMenuOpen){
            return;
        }
        const handlePointerDown=(event)=>{
            if(userMenuRef.current&&!userMenuRef.current.contains(event.target)){
                setIsUserMenuOpen(false);
            }
        };
        const handleKeyDown=(event)=>{
            if(event.key==='Escape'){
                setIsUserMenuOpen(false);
                userMenuRef.current?.querySelector('#profileDropdown')?.focus();
            }
        };
        document.addEventListener('mousedown',handlePointerDown);
        document.addEventListener('touchstart',handlePointerDown);
        document.addEventListener('keydown',handleKeyDown);
        return ()=>{
            document.removeEventListener('mousedown',handlePointerDown);
            document.removeEventListener('touchstart',handlePointerDown);
            document.removeEventListener('keydown',handleKeyDown);
        };
    },[isUserMenuOpen]);

    const closeUserMenu=()=>setIsUserMenuOpen(false);

    const handleLogout=async ()=>{
        closeUserMenu();
        try{
			await axios.post('auth/logout',{},{ 
				headers:{
					Authorization:`${props.token}`
				}
			});
		}catch(error){
			// Even if the server call fails (e.g. token already expired),
			// the local session must still be cleared.
			console.log('Logout error : ',error.message);
            if(error.response){
    			console.log('Logout error response: ',error.response.data.message);
            }
		}finally{
			localStorage.removeItem('token');
			delete axios.defaults.headers.common['Authorization'];
			router.push('/login');
		}
    }
    const renderUserMenu=()=>{
        return (
            <div className="dropdown" ref={userMenuRef}>
                <button
                    type="button"
                    className="nav-link dropdown-toggle d-flex align-items-center gap-1"
                    id="profileDropdown"
                    aria-haspopup="menu"
                    aria-expanded={isUserMenuOpen}
                    aria-controls="profileDropdownMenu"
                    onClick={()=>setIsUserMenuOpen((prev)=>!prev)}
                >
                    <User size={16} /> <span className={styles.navUserName}>{props.user.name}</span>
                </button>
                <ul
                    id="profileDropdownMenu"
                    className={`dropdown-menu dropdown-menu-end ${isUserMenuOpen ? 'show' : ''}`}
                    aria-labelledby="profileDropdown"
                >
                    <li><Link href="/dashboard/profile" className="dropdown-item" onClick={closeUserMenu}>Profile</Link></li>
                    <li><Link href="/dashboard/profile#change-password" className="dropdown-item" onClick={closeUserMenu}>Change password</Link></li>
                    <li><hr className="dropdown-divider"/></li>
                    <li><button type="button" className={`dropdown-item ${styles.dropdownItemButton}`} onClick={handleLogout}>Logout</button></li>
                </ul>
            </div>
        )
    }
    return (
        <nav className={`navbar navbar-expand-lg fixed-top ${styles.nav}`}>
            <div className="container-fluid">
                
                <Link href="/" className="navbar-brand my-auto">Gede Arya</Link>
                <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarSupportedContent" aria-controls="navbarSupportedContent" aria-expanded="false" aria-label="Toggle navigation">
                    <span className="navbar-toggler-icon"></span>
                </button>
                
                <div className="collapse navbar-collapse" id="navbarSupportedContent">
                    <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                        <li className="nav-item dropdown">
                        <a className="nav-link dropdown-toggle" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                            Home
                        </a>
                        <ul className="dropdown-menu" aria-labelledby="navbarDropdown">
                            <li><Link href="/" className="dropdown-item">Prod home</Link></li>
                            <li><Link href="/preview-home" className="dropdown-item">Dev home</Link></li>
                        </ul>
                        </li>
                    </ul>
                    <div className="d-flex align-items-center justify-content-between justify-content-lg-end ms-lg-auto py-2 py-lg-0">
                        { props.isAuth === false ? (
                            <>
                            <Link href="/login" className="btn btn-outline-dark me-2">Login</Link>
                            <Link href="/register" className="btn btn-dark">Register</Link>
                            </>
                        ):(
                            renderUserMenu()
                        ) }
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default Navbar;
