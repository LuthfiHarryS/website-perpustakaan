import React from 'react';

const Navbar = ({ theme, handleToggleTheme, page, setPage, resetHome, onHelpClick }) => {
  return (
    <div className="navbar bg-base-100/95 backdrop-blur-md fixed top-0 w-full z-50 shadow-sm border-b border-base-200 transition-colors duration-300">
      <div className="navbar-start">
        {/* LOGO & NAMA */}
        <div className="flex items-center gap-2 px-2 cursor-pointer hover:opacity-80 transition-opacity" onClick={() => {setPage("user"); resetHome();}}>
            <div className="bg-blue-600 text-white p-2 rounded-lg shadow-md">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                </svg>
            </div>
            <div>
                <a className="font-bold text-xl tracking-tight text-primary">LIBRA</a>
                <p className="text-[10px] opacity-60 -mt-1 font-medium tracking-wider text-base-content">SMART LIBRARY</p>
            </div>
        </div>
      </div>

      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1 gap-2 font-medium">
          {/* PERBAIKAN TOMBOL MENU: Menggunakan text-primary saat aktif, dan text-base-content saat tidak aktif */}
          <li>
            <a 
                className={page === 'user' ? "bg-primary/10 text-primary font-bold" : "text-base-content hover:bg-base-200"} 
                onClick={() => {setPage("user"); resetHome();}}
            >
                Beranda
            </a>
          </li>
          <li>
            <a 
                className={page === 'about' ? "bg-primary/10 text-primary font-bold" : "text-base-content hover:bg-base-200"} 
                onClick={() => setPage("about")}
            >
                Tentang
            </a>
          </li>
        </ul>
      </div>

      <div className="navbar-end gap-2">
        <button className="btn btn-ghost btn-circle text-base-content" onClick={onHelpClick} title="Bantuan / Tutorial">
          <div className="indicator">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
        </button>

        {/* PERBAIKAN LOGO MATAHARI (SUN ICON) */}
        <label className="swap swap-rotate btn btn-ghost btn-circle text-base-content">
          <input type="checkbox" onChange={handleToggleTheme} checked={theme === "dark"} />
          
          {/* Ikon Matahari (Light Mode) - Lingkaran Utuh */}
          <svg className="swap-on fill-current w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M5.64,17l-.71.71a1,1,0,0,0,0,1.41,1,1,0,0,0,1.41,0l.71-.71A1,1,0,0,0,5.64,17ZM5,12a1,1,0,0,0-1-1H3a1,1,0,0,0,0,2H4A1,1,0,0,0,5,12Zm7-7a1,1,0,0,0,1-1V3a1,1,0,0,0-2,0V4A1,1,0,0,0,12,5ZM5.64,7.05a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29,1,1,0,0,0,0-1.41l-.71-.71A1,1,0,0,0,5.64,7.05Zm12,1.41a1,1,0,0,0,.7.29,1,1,0,0,0,.71-.29l.71-.71a1,1,0,0,0,0-1.41,1,1,0,0,0-1.41,0l-.71.71A1,1,0,0,0,17.64,8.46Zm1.06,10.61a1,1,0,0,0-1.41,0,1,1,0,0,0,0,1.41l.71.71a1,1,0,0,0,1.41,0,1,1,0,0,0,0-1.41ZM21,12a1,1,0,0,0-1,1h1a1,1,0,0,0,0-2Zm-9,8a1,1,0,0,0-1,1v1a1,1,0,0,0,2,0V21A1,1,0,0,0,12,20Zm7-7a1,1,0,0,0,1-1h1a1,1,0,0,0,0-2h-1A1,1,0,0,0,19,13Z"/>
          </svg>
          
          {/* Ikon Bulan (Dark Mode) */}
          <svg className="swap-off fill-current w-6 h-6" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M21.64,13a1,1,0,0,0-1.05-.14,8.05,8.05,0,0,1-3.37.73A8.15,8.15,0,0,1,9.08,5.49a8.59,8.59,0,0,1,.25-2A1,1,0,0,0,8,2.36,10.14,10.14,0,1,0,21.64,13Zm-9.5,6.69A8.14,8.14,0,0,1,7.08,5.22v.27A10.15,10.15,0,0,0,17.22,15.63a9.79,9.79,0,0,0,2.1-.22A8.11,8.11,0,0,1,12.14,19.73Z"/>
          </svg>
        </label>

        {/* DROPDOWN MENU (MOBILE) */}
        <div className="dropdown dropdown-end">
          <label tabIndex={0} className="btn btn-ghost lg:hidden text-base-content">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h8m-8 6h16" /></svg>
          </label>
          <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52">
            <li onClick={() => {setPage("user"); resetHome();}}><a className={page === 'user' ? "text-primary font-bold" : ""}>Beranda</a></li>
            <li onClick={() => setPage("about")}><a className={page === 'about' ? "text-primary font-bold" : ""}>Tentang Aplikasi</a></li>
            <div className="divider my-1"></div>
            <li onClick={() => setPage("login")}><a className="text-primary font-bold">LOGIN ADMIN</a></li>
          </ul>
        </div>
        
        {/* BUTTON LOGIN ADMIN (DESKTOP) */}
        <div className="hidden lg:block ml-2">
            <button onClick={() => setPage("login")} className="btn btn-primary btn-sm rounded-full px-6">Admin</button>
        </div>
      </div>
    </div>
  );
};

export default Navbar;