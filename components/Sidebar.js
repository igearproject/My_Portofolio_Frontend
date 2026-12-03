import {FileText,Image as ImageIcon,Layers,Mail,MessageCircle,User} from 'react-feather';
import { Tooltip } from 'react-tooltip';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import styles from '../styles/Dashboard.module.css';

const Sidebar = () => {
    const router = useRouter();
    // Render tooltip di body supaya tidak terjebak stacking context sidebar
    // (sidebar position: sticky) dan tidak tertutup editor/iframe.
    const [portalRoot,setPortalRoot]=useState(null);
    useEffect(()=>{
        setPortalRoot(document.body);
    },[]);

    const isActive = (href) => router.pathname === href || router.pathname.startsWith(`${href}/`);
    const linkClass = (href) => `${styles.sidebarLink} ${isActive(href) ? styles.sidebarLinkActive : ''}`;

    return (
        <div className={styles.sidebar}>
            <Link
                href="/dashboard/home"
                className={linkClass('/dashboard/home')}
                aria-current={isActive('/dashboard/home') ? 'page' : undefined}
                data-tooltip-id="sidebar-tooltip"
                data-tooltip-content="Pages"
            >
                <FileText size={18}/>
            </Link>
            <Link
                href="/dashboard/components"
                className={linkClass('/dashboard/components')}
                aria-current={isActive('/dashboard/components') ? 'page' : undefined}
                data-tooltip-id="sidebar-tooltip"
                data-tooltip-content="Components"
            >
                <Layers size={18}/>
            </Link>
            <a
                className={styles.sidebarLink}
                href="#"
                data-tooltip-id="sidebar-tooltip"
                data-tooltip-content="Comments (upcoming)"
            >
                <MessageCircle size={18}/>
            </a>
            <Link
                href="/dashboard/message/"
                className={linkClass('/dashboard/message')}
                aria-current={isActive('/dashboard/message') ? 'page' : undefined}
                data-tooltip-id="sidebar-tooltip"
                data-tooltip-content="Email"
            >
                <Mail size={18}/>
            </Link>
            <Link
                href="/dashboard/images"
                className={linkClass('/dashboard/images')}
                aria-current={isActive('/dashboard/images') ? 'page' : undefined}
                data-tooltip-id="sidebar-tooltip"
                data-tooltip-content="Media"
            >
                <ImageIcon size={18}/>
            </Link>
            <Link
                href="/dashboard/profile"
                className={linkClass('/dashboard/profile')}
                aria-current={isActive('/dashboard/profile') ? 'page' : undefined}
                data-tooltip-id="sidebar-tooltip"
                data-tooltip-content="Profile"
            >
                <User size={18}/>
            </Link>

            <Tooltip
                id="sidebar-tooltip"
                place="right"
                offset={8}
                portalRoot={portalRoot}
            />
        </div>
    )
}

export default Sidebar;
