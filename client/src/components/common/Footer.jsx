import React from 'react';

const Footer = () => (
  <footer className="mt-auto border-t border-stone-800 bg-stone-950 py-8 print:hidden">
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:items-baseline sm:px-6 sm:text-left lg:px-8">
      <span className="font-['Fraunces',Georgia,serif] text-lg font-semibold leading-none text-stone-50">
        Campus<span className="text-[#d8b46a]">Events</span>
      </span>
      <p className="text-[13px] text-stone-500 sm:text-right">
        Department of Computer Science &amp; Engineering · DBMS Mini Project
      </p>
    </div>
  </footer>
);

export default Footer;