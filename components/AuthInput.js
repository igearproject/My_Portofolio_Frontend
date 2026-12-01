import { useState } from "react";
import Icon from "./Icon";
import styles from "../styles/Auth.module.css";

const AuthInput = ({ icon = "user", type = "text", className = "", ...props }) => {
    const [visible, setVisible] = useState(false);
    const isPassword = type === "password";
    const inputType = isPassword && visible ? "text" : type;

    return (
        <div className={`${styles.field} ${className}`}>
            <span className={styles.fieldIcon}>
                <Icon name={icon} />
            </span>
            <input type={inputType} className={styles.input} {...props} />
            {isPassword && (
                <button
                    type="button"
                    className={styles.toggle}
                    onClick={() => setVisible(!visible)}
                    aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
                    tabIndex={-1}
                >
                    <Icon name={visible ? "eyeOff" : "eye"} />
                </button>
            )}
        </div>
    );
};

export default AuthInput;
