import Head from "next/head";
import Link from "next/link";
import styles from "../styles/Auth.module.css";

const AuthLayout = ({
    title,
    pageTitle,
    heading,
    subheading,
    children,
    footer,
}) => {
    return (
        <main className={styles.page}>
            <Head>
                <title>{pageTitle}</title>
            </Head>
            <div className={styles.card}>
                <aside className={styles.aside}>
                    <div className={styles.brand}>
                        <div className={styles.brandName}>Gede Arya</div>
                        <span className={styles.brandRole}>Fullstack Web Developer</span>
                    </div>

                    <div className={styles.asideBody}>
                        <h2 className={styles.asideTitle}>{title}</h2>
                        <p className={styles.asideText}>
                            Kelola portofolio, project, dan pesan masuk dalam satu dashboard yang rapi.
                        </p>
                        <div className={styles.chips}>
                            <span className={styles.chip}>Portfolio</span>
                            <span className={styles.chip}>Project</span>
                            <span className={styles.chip}>Pesan</span>
                        </div>
                    </div>

                    <div className={styles.asideFoot}>
                        &copy; {new Date().getFullYear()} Gede Arya. All rights reserved.
                    </div>
                </aside>

                <section className={styles.formPanel}>
                    <Link href="/" className={styles.mobileBrand}>
                        Gede Arya
                    </Link>

                    <h1 className={styles.heading}>{heading}</h1>
                    <p className={styles.subheading}>{subheading}</p>

                    {children}

                    {footer && <div className={styles.footer}>{footer}</div>}
                </section>
            </div>
        </main>
    );
};

export default AuthLayout;
