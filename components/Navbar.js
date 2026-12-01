import Link from "next/link";
import { User } from "react-feather";
import { useRouter } from 'next/router';
import axios from "axios";
import styles from "../styles/Dashboard.module.css";

const Navbar = (props) => {
    const router = useRouter();
    const handleLogout=async ()=>{
        try{
			axios.post('auth/logout',{
				headers:{
					Authorization:`${props.token}`
				}
				
			}).then((response)=>{
                console.log('Response : ',response);
                localStorage.removeItem('token');
                router.push('/login');
            })
			
		}catch(error){
			console.log('Logout error : ',error.message);
            if(error.response){
    			console.log('Logout error response: ',error.response.data.message);
            }
		}
    }
    const renderUserMenu=()=>{
        return (
            <div className="dropdown">
                <a className="nav-link dropdown-toggle d-flex align-items-center gap-1" href="#" id="profileDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                    <User size={16} /> {props.user.name}
                </a>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="profileDropdown">
                    <li><a className="dropdown-item" href="#">Profile</a></li>
                    <li><a className="dropdown-item" href="#">Change password</a></li>
                    <li><hr className="dropdown-divider"/></li>
                    <li><a className="dropdown-item" href="#" onClick={handleLogout}>Logout</a></li>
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
