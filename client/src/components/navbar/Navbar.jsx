import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "./navbar.scss";
import useAuthStore from "../../store/useAuthStore";

function Navbar() {
    const { user, logout } = useAuthStore();
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const menuButtonRef = useRef(null);

    const profilePath = user?.role === "admin" ? "/profile/admin" : "/profile";
    const profileLabel = user?.role === "admin" ? "Admin Dashboard" : "Profile";
    const isActive = (path) => (pathname === path ? "active" : "");

    const closeMenu = () => setOpen(false);

    const handleLogout = async () => {
        closeMenu();
        await logout();
        navigate("/");
    };

    // Close the menu whenever the page changes
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    // Lock page scroll while the menu is open
    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    // While open: Escape closes the menu, and so does growing to a desktop width
    // (e.g. rotating a phone), because the hamburger button is hidden there.
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        const onResize = () => {
            if (menuButtonRef.current && menuButtonRef.current.offsetParent === null) {
                setOpen(false);
            }
        };

        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("resize", onResize);
        return () => {
            window.removeEventListener("keydown", onKeyDown);
            window.removeEventListener("resize", onResize);
        };
    }, [open]);

    return (
        <>
            <nav>
                <div className="left">
                    <Link to="/" className="logo">
                        <img src="/logo.svg" alt="TGUsEstate Logo" />
                        <span>TGUsEstate</span>
                    </Link>
                    <div className="links">
                        <Link to="/" className={isActive("/")}>Home</Link>
                        <Link to="/list" className={isActive("/list")}>Properties</Link>
                        <Link to="/about" className={isActive("/about")}>About</Link>
                    </div>
                </div>

                <div className="right">
                    <div className="auth-links">
                        {user ? (
                            <Link to={profilePath} className={isActive(profilePath)}>
                                {profileLabel}
                            </Link>
                        ) : (
                            <>
                                <Link to="/login" className={isActive("/login")}>Sign in</Link>
                                <Link to="/register" className="register">Sign up</Link>
                            </>
                        )}
                    </div>

                    <button
                        type="button"
                        ref={menuButtonRef}
                        className="menuButton"
                        aria-label={open ? "Close menu" : "Open menu"}
                        aria-expanded={open}
                        aria-controls="mobile-menu"
                        onClick={() => setOpen((prev) => !prev)}
                    >
                        <img src={open ? "/close.svg" : "/menu.svg"} alt="" />
                    </button>
                </div>
            </nav>

            {/* The backdrop and menu live outside <nav> on purpose: inside it they were
                trapped in the nav's stacking context and the backdrop covered the menu. */}
            <div
                className={`menu-backdrop ${open ? "active" : ""}`}
                onClick={closeMenu}
                aria-hidden="true"
            />

            <aside
                id="mobile-menu"
                className={`mobile-menu ${open ? "active" : ""}`}
                inert={!open}
            >
                <button
                    type="button"
                    className="menuClose"
                    aria-label="Close menu"
                    onClick={closeMenu}
                >
                    <img src="/close.svg" alt="" />
                </button>

                <Link to="/" className={isActive("/")} onClick={closeMenu}>Home</Link>
                <Link to="/list" className={isActive("/list")} onClick={closeMenu}>Properties</Link>
                <Link to="/about" className={isActive("/about")} onClick={closeMenu}>About</Link>

                {user ? (
                    <>
                        <Link to={profilePath} className={isActive(profilePath)} onClick={closeMenu}>
                            {profileLabel}
                        </Link>
                        <button type="button" className="menuLogout" onClick={handleLogout}>
                            Logout
                        </button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className={isActive("/login")} onClick={closeMenu}>Sign in</Link>
                        <Link to="/register" className="register" onClick={closeMenu}>Sign up</Link>
                    </>
                )}
            </aside>
        </>
    );
}

export default Navbar;