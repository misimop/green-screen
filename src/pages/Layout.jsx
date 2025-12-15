
import React from 'react';

export default function Layout({ children, currentPageName }) {
  return (
    <div className="min-h-screen">
      <style>{`
        /* Custom Font - Colfax */
        /* Place Colfax font files in /public/fonts/ folder */
        /* Supported formats: .woff2, .woff, .ttf */
        
        @font-face {
          font-family: 'Colfax';
          src: url('/fonts/Colfax-Regular.woff2') format('woff2'),
               url('/fonts/Colfax-Regular.woff') format('woff'),
               url('/fonts/Colfax-Regular.ttf') format('truetype');
          font-weight: 400;
          font-style: normal;
          font-display: swap;
        }
        
        @font-face {
          font-family: 'Colfax';
          src: url('/fonts/Colfax-Medium.woff2') format('woff2'),
               url('/fonts/Colfax-Medium.woff') format('woff'),
               url('/fonts/Colfax-Medium.ttf') format('truetype');
          font-weight: 500;
          font-style: normal;
          font-display: swap;
        }
        
        @font-face {
          font-family: 'Colfax';
          src: url('/fonts/Colfax-Bold.woff2') format('woff2'),
               url('/fonts/Colfax-Bold.woff') format('woff'),
               url('/fonts/Colfax-Bold.ttf') format('truetype');
          font-weight: 700;
          font-style: normal;
          font-display: swap;
        }

        /* Apply custom font to entire app */
        * {
          font-family: 'Colfax', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }

        /* Brand Colors */
        :root {
          /* Main Color - PMS 2612C / RAL 4006 */
          --brand-primary: #831f82;
          --brand-primary-rgb: 131, 31, 130;
          
          /* Extra Color - PMS 2655 / RAL 4005 */
          --brand-secondary: #8b6faf;
          --brand-secondary-rgb: 139, 111, 175;
        }
      `}</style>
      {children}
    </div>
  );
}
