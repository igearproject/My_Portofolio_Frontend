import {FileText,Image as ImageIcon,Layers,Mail,MessageCircle} from 'react-feather';
import { Tooltip } from 'react-tooltip';
import Link from 'next/link';

const Sidebar = () => {
    return (
        <div className="p-0 " >
            <div className="card text-dark bg-light rounded-0 "  style={{height:'100%',width:'60px'}}>
                <div className="card-body p-0 pt-3">
                    <ul className="nav flex-column sticky-top" style={{paddingTop:'56px',width:'60px'}}>
                        <li className="nav-item " >
                            <Link
                                href="/dashboard/home"
                                className="nav-link link-dark"
                                aria-current="page"
                                data-tooltip-id="sidebar-tooltip"
                                data-tooltip-content="Pages"
                            >
                                <FileText/>
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link
                                href="/dashboard/components"
                                className="nav-link link-dark"
                                data-tooltip-id="sidebar-tooltip"
                                data-tooltip-content="Components"
                            >
                                <Layers/>
                            </Link>
                        </li>
                        <li className="nav-item">
                            <a
                                className="nav-link link-dark"
                                href="#"
                                data-tooltip-id="sidebar-tooltip"
                                data-tooltip-content="Comments (upcoming)"
                            >
                                <MessageCircle/>
                            </a>
                        </li>
                        <li className="nav-item">
                            <Link
                                href="/dashboard/message/"
                                className="nav-link link-dark"
                                data-tooltip-id="sidebar-tooltip"
                                data-tooltip-content="Email"
                            >
                                <Mail/>
                            </Link>
                        </li>
                        <li className="nav-item">
                            <Link
                                href="/dashboard/images"
                                className="nav-link link-dark"
                                data-tooltip-id="sidebar-tooltip"
                                data-tooltip-content="Media"
                            >
                                <ImageIcon/>
                            </Link>
                        </li>
                    </ul>
                </div>
            </div>
            <Tooltip
                id="sidebar-tooltip"
                place="top-start"
                offset={8}
                variant="dark"
                style={{ zIndex: 2000 }}
            />
        </div>
    )
}

export default Sidebar
