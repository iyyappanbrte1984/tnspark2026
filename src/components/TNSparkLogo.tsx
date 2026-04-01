import React from 'react';
import logo from '../assets/tnspark.jpg';   // or './assets/tnspark.jpg' depending on step 1

interface TNSparkLogoProps {
  className?: string;
}

export const TNSparkLogo = ({
  className = 'w-15 h-15',
}: { className?: string }) => (
  <div
    className={`relative flex items-center justify-center rounded-full bg-white shadow-md overflow-hidden ${className} border-4 border-[#e8ebef]`}
  >
    <img
      src={logo}                 // your imported image
      alt="TN SPARK Logo"
      className="w-full h-full object-cover"   // <— fill the circle
    />
  </div>
);

